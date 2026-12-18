#!/usr/bin/env node
/**
 * Safely inspect or prune disposable .cache/ directories without touching active episode caches.
 * Dry-run is the default; pass --apply to delete prunable entries.
 *
 * Usage:
 *   pnpm run cache:prune [--dry-run] [--apply] [--json] [--root=<dir>]
 */
import { existsSync, lstatSync, readdirSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const defaultRoot = fileURLToPath(new URL('..', import.meta.url));

function dirSize(target) {
  let total = 0;
  const st = lstatSync(target);
  if (!st.isDirectory()) return st.size;
  for (const entry of readdirSync(target, { withFileTypes: true })) {
    const full = join(target, entry.name);
    if (entry.isSymbolicLink()) total += lstatSync(full).size;
    else if (entry.isDirectory()) total += dirSize(full);
    else total += lstatSync(full).size;
  }
  return total;
}

function hasBusyLock(target) {
  if (!existsSync(target) || !lstatSync(target).isDirectory()) return false;
  for (const entry of readdirSync(target, { withFileTypes: true })) {
    if (entry.name === '.busy' || entry.name === '.lock') return true;
  }
  return false;
}

function formatBytes(bytes) {
  if (bytes >= 1024 ** 3) return (bytes / 1024 ** 3).toFixed(2) + ' GB';
  if (bytes >= 1024 ** 2) return (bytes / 1024 ** 2).toFixed(1) + ' MB';
  if (bytes >= 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return bytes + ' B';
}

export function scanCache(rootDir = defaultRoot) {
  const root = resolve(rootDir);
  const cacheDir = join(root, '.cache');
  const episodesDir = join(root, 'episodes');
  const releasesDir = join(root, 'out', 'releases');

  const activeEpisodes = new Set(
    existsSync(episodesDir)
      ? readdirSync(episodesDir, { withFileTypes: true })
          .filter((d) => d.isDirectory())
          .map((d) => d.name)
      : []
  );

  const releaseZips = existsSync(releasesDir)
    ? readdirSync(releasesDir).filter((f) => f.endsWith('.zip'))
    : [];

  const entries = [];
  if (!existsSync(cacheDir)) {
    return { root, cacheDir, entries, pruneBytes: 0, keepBytes: 0 };
  }

  for (const top of readdirSync(cacheDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const topPath = join(cacheDir, top.name);
    const relTop = `.cache/${top.name}`;

    if (top.isDirectory() && (top.name === 'remotion' || top.name === 'director')) {
      for (const sub of readdirSync(topPath, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
        const subPath = join(topPath, sub.name);
        const rel = `${relTop}/${sub.name}`;
        const bytes = dirSize(subPath);
        if (hasBusyLock(subPath)) {
          entries.push({ path: rel, action: 'KEEP', bytes, reason: 'busy/locked' });
        } else if (activeEpisodes.has(sub.name)) {
          entries.push({ path: rel, action: 'KEEP', bytes, reason: `active ${top.name} episode` });
        } else {
          entries.push({ path: rel, action: 'PRUNE', bytes, reason: `orphaned ${top.name} cache (episode removed)` });
        }
      }
      continue;
    }

    const bytes = dirSize(topPath);
    if (hasBusyLock(topPath)) {
      entries.push({ path: relTop, action: 'KEEP', bytes, reason: 'busy/locked' });
      continue;
    }

    if (/^verify-/.test(top.name)) {
      entries.push({ path: relTop, action: 'PRUNE', bytes, reason: 'disposable verify:isolated workspace' });
    } else if (/^batch-/.test(top.name)) {
      entries.push({ path: relTop, action: 'PRUNE', bytes, reason: 'disposable batch staging workspace' });
    } else if (/^(phase\d+|p\d+)$/.test(top.name)) {
      const num = top.name.replace(/\D+/g, '');
      const hasZip = releaseZips.some((z) => z.includes(`phase${num}`));
      entries.push({
        path: relTop,
        action: 'PRUNE',
        bytes,
        reason: hasZip ? `packed phase${num} staging cache` : `temporary phase${num} staging cache`,
      });
    } else {
      entries.push({ path: relTop, action: 'KEEP', bytes, reason: 'unclassified cache entry (protected by default)' });
    }
  }

  const pruneBytes = entries.filter((e) => e.action === 'PRUNE').reduce((s, e) => s + e.bytes, 0);
  const keepBytes = entries.filter((e) => e.action === 'KEEP').reduce((s, e) => s + e.bytes, 0);
  return { root, cacheDir, entries, pruneBytes, keepBytes };
}

export function pruneCache({ rootDir = defaultRoot, apply = false } = {}) {
  const report = scanCache(rootDir);
  const removed = [];
  if (apply) {
    for (const item of report.entries) {
      if (item.action === 'PRUNE') {
        rmSync(join(report.root, item.path), { recursive: true, force: true });
        removed.push(item.path);
      }
    }
  }
  return { ...report, mode: apply ? 'apply' : 'dry-run', removed };
}

function main() {
  const args = process.argv.slice(2);
  let apply = false;
  let asJson = false;
  let rootDir = defaultRoot;

  for (const arg of args) {
    if (arg === '--dry-run') apply = false;
    else if (arg === '--apply') apply = true;
    else if (arg === '--json') asJson = true;
    else if (arg.startsWith('--root=')) rootDir = arg.slice('--root='.length);
    else throw Error('Tham số không hợp lệ: ' + arg + ' (dùng --dry-run | --apply | --json | --root=<dir>)');
  }

  const result = pruneCache({ rootDir, apply });
  if (asJson) {
    console.log(JSON.stringify(result, null, 2));
    return;
  }

  console.log(`cache:prune [${result.mode}] · ${result.cacheDir}`);
  for (const e of result.entries) {
    console.log(`  [${e.action.padEnd(5)}] ${formatBytes(e.bytes).padStart(9)}  ${e.path}  (${e.reason})`);
  }
  console.log(`Giữ lại: ${formatBytes(result.keepBytes)} · Có thể dọn: ${formatBytes(result.pruneBytes)}`);
  if (!apply && result.pruneBytes > 0) {
    console.log('Chế độ --dry-run: chưa xóa tệp nào. Chạy lại với --apply khi đã xác nhận.');
  } else if (apply) {
    console.log(`Đã dọn ${result.removed.length} mục (${formatBytes(result.pruneBytes)}).`);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))) {
  try {
    main();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
