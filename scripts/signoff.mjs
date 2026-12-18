#!/usr/bin/env node
/**
 * Manage technical vs editorial signoff manifests (out/episodes/<id>/signoff.json).
 *
 * Usage:
 *   pnpm run signoff sync [episodeId...] [--root=<dir>]
 *   pnpm run signoff check [episodeId...] [--require-approved] [--json] [--root=<dir>]
 *   pnpm run signoff approve <episodeId> --reviewer="<name>" --mute-ok --whitespace-ok --audio-licensed [--notes="..."] [--root=<dir>]
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const defaultRoot = fileURLToPath(new URL('..', import.meta.url));

function sha256File(path) {
  return createHash('sha256').update(readFileSync(path)).digest('hex');
}

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

function writeJsonAtomic(path, data) {
  mkdirSync(resolve(path, '..'), { recursive: true });
  writeFileSync(path, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

function listEpisodeIds(root) {
  const epRoot = join(root, 'episodes');
  if (!existsSync(epRoot)) return [];
  return readdirSync(epRoot, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();
}

export function resolveEpisodePaths(root, id) {
  const epDir = join(root, 'episodes', id);
  const outDir = join(root, 'out', 'episodes', id);
  const manifestPath = join(epDir, 'episode.json');
  const manifest = existsSync(manifestPath) ? readJson(manifestPath) : null;
  const pipeline =
    manifest?.pipeline ||
    (existsSync(join(epDir, 'story.json')) ? 'director' : 'remotion');
  const videoRel =
    pipeline === 'director'
      ? `out/episodes/${id}/fallow.mp4`
      : `out/episodes/${id}/episode_final.mp4`;
  const qaRel =
    pipeline === 'director'
      ? `out/episodes/${id}/qa.json`
      : `out/episodes/${id}/episode_final.qa.json`;
  return {
    id,
    pipeline,
    manifest,
    outDir,
    videoRel,
    qaRel,
    videoPath: join(root, videoRel),
    qaPath: join(root, qaRel),
    signoffPath: join(outDir, 'signoff.json'),
  };
}

export function computeTechnicalStatus(info) {
  if (!existsSync(info.videoPath) || !existsSync(info.qaPath)) {
    return {
      status: 'MISSING',
      qaFile: info.qaRel,
      sha256: null,
      verifiedAt: new Date().toISOString(),
      reason: !existsSync(info.videoPath) ? 'missing_video' : 'missing_qa',
    };
  }
  const qa = readJson(info.qaPath);
  const actualSha = sha256File(info.videoPath);
  const shaMatch = qa.sha256 === actualSha;
  const pass = qa.status === 'PASS' && shaMatch;
  return {
    status: pass ? 'PASS' : 'FAIL',
    qaFile: info.qaRel,
    sha256: actualSha,
    verifiedAt: new Date().toISOString(),
    ...(pass ? {} : { reason: qa.status !== 'PASS' ? 'qa_failed' : 'sha256_mismatch' }),
  };
}

function defaultEditorial(existing, technical) {
  if (
    existing?.editorialStatus &&
    existing.editorialStatus.status === 'APPROVED' &&
    existing.technicalStatus?.sha256 &&
    existing.technicalStatus.sha256 === technical.sha256 &&
    technical.status === 'PASS'
  ) {
    return existing.editorialStatus;
  }
  const invalidated =
    existing?.editorialStatus?.status === 'APPROVED' &&
    existing.technicalStatus?.sha256 !== technical.sha256;
  return {
    status: 'PENDING',
    reviewer: null,
    reviewedAt: null,
    muteComprehensible: null,
    whitespaceChecked: null,
    audioLicenseVerified: false,
    notes: invalidated
      ? 'MP4 đã thay đổi sau lần duyệt trước; cần người phụ trách duyệt thẩm mỹ lại.'
      : 'Chờ người phụ trách nghe-xem 1x (tắt tiếng vẫn hiểu, khoảng trống 30-40%, bản quyền âm thanh) trước khi chuyển sang APPROVED.',
  };
}

export function syncSignoff(root, id) {
  const info = resolveEpisodePaths(root, id);
  const existing = existsSync(info.signoffPath) ? readJson(info.signoffPath) : null;
  const technicalStatus = computeTechnicalStatus(info);
  const editorialStatus = defaultEditorial(existing, technicalStatus);
  const record = {
    schemaVersion: 1,
    episodeId: id,
    pipeline: info.pipeline,
    videoFile: info.videoRel,
    technicalStatus,
    editorialStatus,
  };
  writeJsonAtomic(info.signoffPath, record);
  return record;
}

export function approveSignoff(root, id, opts) {
  const info = resolveEpisodePaths(root, id);
  const technicalStatus = computeTechnicalStatus(info);
  if (technicalStatus.status !== 'PASS') {
    throw Error(`Không thể APPROVED ${id}: technicalStatus=${technicalStatus.status}`);
  }
  if (!opts.reviewer || !opts.reviewer.trim()) {
    throw Error('Cần --reviewer="<tên người duyệt>"');
  }
  if (!opts.muteOk || !opts.whitespaceOk || !opts.audioLicensed) {
    throw Error('Cần xác nhận đủ --mute-ok --whitespace-ok --audio-licensed để chuyển sang APPROVED');
  }
  const record = {
    schemaVersion: 1,
    episodeId: id,
    pipeline: info.pipeline,
    videoFile: info.videoRel,
    technicalStatus,
    editorialStatus: {
      status: 'APPROVED',
      reviewer: opts.reviewer.trim(),
      reviewedAt: new Date().toISOString(),
      muteComprehensible: true,
      whitespaceChecked: true,
      audioLicenseVerified: true,
      notes: opts.notes || 'Đã duyệt nghe-xem 1x và xác nhận bản quyền âm thanh.',
    },
  };
  writeJsonAtomic(info.signoffPath, record);
  return record;
}

export function checkSignoff(root, id, { requireApproved = false } = {}) {
  const info = resolveEpisodePaths(root, id);
  const issues = [];
  if (!existsSync(info.signoffPath)) {
    return { episodeId: id, ok: false, issues: ['missing_signoff_json'] };
  }
  const data = readJson(info.signoffPath);
  const liveTech = computeTechnicalStatus(info);
  if (data.schemaVersion !== 1 || data.episodeId !== id) issues.push('invalid_schema');
  if (liveTech.status !== 'PASS') issues.push(`technical_${liveTech.status.toLowerCase()}`);
  if (data.technicalStatus?.sha256 !== liveTech.sha256) issues.push('stale_signoff_sha256');
  const edStatus = data.editorialStatus?.status;
  if (!['PENDING', 'APPROVED', 'REJECTED'].includes(edStatus)) issues.push('invalid_editorial_status');
  if (edStatus === 'APPROVED') {
    if (!data.editorialStatus.reviewer || !data.editorialStatus.reviewedAt) issues.push('missing_reviewer_metadata');
    if (!data.editorialStatus.muteComprehensible || !data.editorialStatus.whitespaceChecked || !data.editorialStatus.audioLicenseVerified) {
      issues.push('incomplete_approval_checklist');
    }
  }
  if (requireApproved && edStatus !== 'APPROVED') issues.push('editorial_not_approved');
  return {
    episodeId: id,
    ok: issues.length === 0,
    technicalStatus: liveTech.status,
    editorialStatus: edStatus ?? 'UNKNOWN',
    issues,
  };
}

function main() {
  const rawArgs = process.argv.slice(2);
  const cmd = rawArgs[0] || 'check';
  let root = defaultRoot;
  let asJson = false;
  let requireApproved = false;
  let reviewer = '';
  let notes = '';
  let muteOk = false;
  let whitespaceOk = false;
  let audioLicensed = false;
  const positional = [];

  for (const arg of rawArgs.slice(1)) {
    if (arg === '--json') asJson = true;
    else if (arg === '--require-approved') requireApproved = true;
    else if (arg === '--mute-ok') muteOk = true;
    else if (arg === '--whitespace-ok') whitespaceOk = true;
    else if (arg === '--audio-licensed') audioLicensed = true;
    else if (arg.startsWith('--root=')) root = resolve(arg.slice('--root='.length));
    else if (arg.startsWith('--reviewer=')) reviewer = arg.slice('--reviewer='.length);
    else if (arg.startsWith('--notes=')) notes = arg.slice('--notes='.length);
    else if (!arg.startsWith('-')) positional.push(arg);
    else throw Error('Tham số không hợp lệ: ' + arg);
  }

  if (cmd === 'sync') {
    const ids = positional.length ? positional : listEpisodeIds(root);
    const records = ids.map((id) => syncSignoff(root, id));
    if (asJson) console.log(JSON.stringify(records, null, 2));
    else {
      for (const r of records) {
        console.log(`${r.episodeId} · tech=${r.technicalStatus.status} · editorial=${r.editorialStatus.status} -> out/episodes/${r.episodeId}/signoff.json`);
      }
    }
    return;
  }

  if (cmd === 'approve') {
    if (positional.length !== 1) throw Error('Cần đúng 1 mã tập: signoff approve <id> ...');
    const record = approveSignoff(root, positional[0], { reviewer, notes, muteOk, whitespaceOk, audioLicensed });
    if (asJson) console.log(JSON.stringify(record, null, 2));
    else console.log(`APPROVED ${record.episodeId} by ${record.editorialStatus.reviewer}`);
    return;
  }

  if (cmd === 'check') {
    const ids = positional.length ? positional : listEpisodeIds(root);
    const results = ids.map((id) => checkSignoff(root, id, { requireApproved }));
    const ok = results.every((r) => r.ok);
    if (asJson) console.log(JSON.stringify({ ok, results }, null, 2));
    else {
      for (const r of results) {
        console.log(`[${r.ok ? 'PASS' : 'FAIL'}] ${r.episodeId} · tech=${r.technicalStatus ?? '?'} · editorial=${r.editorialStatus ?? '?'}${r.issues.length ? ' · ' + r.issues.join(', ') : ''}`);
      }
    }
    if (!ok) process.exitCode = 1;
    return;
  }

  throw Error('Lệnh không hợp lệ: ' + cmd + ' (dùng sync | check | approve)');
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))) {
  try {
    main();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
