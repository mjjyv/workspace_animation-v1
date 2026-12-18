#!/usr/bin/env node
/**
 * Create a new numbered episode scaffold in episodes/<nn>-<slug>/ (and public/episodes/<nn>-<slug>/ for Remotion).
 * Usage:
 *   pnpm run episode:new <slug> [--pipeline=remotion|director] [--title="..."] [--dry-run]
 */
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const args = process.argv.slice(2);

let slug = '';
let pipeline = 'remotion';
let title = '';
let dryRun = false;

for (const arg of args) {
  if (arg === '--dry-run') dryRun = true;
  else if (arg.startsWith('--pipeline=')) pipeline = arg.slice('--pipeline='.length);
  else if (arg.startsWith('--title=')) title = arg.slice('--title='.length);
  else if (!arg.startsWith('-') && !slug) slug = arg;
}

if (!slug || !['remotion', 'director'].includes(pipeline)) {
  console.error('Usage: pnpm run episode:new <slug> [--pipeline=remotion|director] [--title="..."] [--dry-run]');
  console.error('Example: pnpm run episode:new quantum-clock --pipeline=remotion');
  process.exit(1);
}

const cleanSlug = slug
  .toLowerCase()
  .replace(/[^a-z0-9-]+/g, '-')
  .replace(/^-+|-+$/g, '');

if (!cleanSlug) {
  console.error('Invalid slug:', slug);
  process.exit(1);
}

const episodesDir = join(root, 'episodes');
const existing = existsSync(episodesDir) ? readdirSync(episodesDir) : [];
let maxNum = -1;
for (const name of existing) {
  const m = /^(\d{2,})-/.exec(name);
  if (m) maxNum = Math.max(maxNum, Number(m[1]));
}
const nextNum = String(maxNum + 1).padStart(2, '0');
const episodeId = `${nextNum}-${cleanSlug}`;
const episodeTitle = title || cleanSlug.replace(/-/g, ' ');

const epDir = join(episodesDir, episodeId);
const pubDir = join(root, 'public', 'episodes', episodeId);


if (existsSync(epDir) || existsSync(pubDir) || existsSync(join(root, 'out', 'episodes', episodeId))) {
  console.error('Episode already exists:', epDir);
  process.exit(1);
}

const manifest = {
  id: episodeId,
  title: episodeTitle,
  pipeline,
  createdAt: new Date().toISOString().slice(0, 10),
  outputDir: `out/episodes/${episodeId}`,
  ...(pipeline === 'remotion'
    ? {
        script: `episodes/${episodeId}/episode_script.md`,
        timestamps: `episodes/${episodeId}/word_timestamps.json`,
        regions: `episodes/${episodeId}/regions.json`,
        publicDir: `public/episodes/${episodeId}`,
      }
    : {
        story: `episodes/${episodeId}/story.json`,
        words: `episodes/${episodeId}/words.json`,
        vo: `episodes/${episodeId}/vo.wav`,
        cacheDir: `.cache/director/${episodeId}`,
      }),
};

const scriptTemplate = `---
episode_id: "${episodeId}"
title: ${JSON.stringify(episodeTitle)}
fps: 60
resolution: "1920x1080"
voiceover_file: "/episodes/${episodeId}/vo.wav"
target_duration_sec: 4
status: DRAFT
target_lufs: -14
---

## Asset Manifest
| ID | Type | Source | Regions |
|---|---|---|---|
| \`hero_card\` | \`kinetic_text\` | \`"Xin chào"\` | \`center\` |

## SCENE 01
**VO:** "Xin chào."
> @during [OBJ:hero_card | pos=center | size=large] [ACT:type_text -> hero_card]
`;

const storyTemplate = {
  id: episodeId,
  title: episodeTitle,
  fps: 60,
  duration: 10,
  chapters: [{ at: 0, title: 'Mở đầu' }],
  shots: [{ at: 0, title: 'Nhịp 1', layout: 'room', role: 'Mở đầu', focus: 'Giới thiệu chủ đề', poster: 2 }],
};

if (dryRun) {
  console.log('[dry-run] Would create episode:', episodeId);
  console.log('  dir:', epDir);
  if (pipeline === 'remotion') console.log('  public:', pubDir);
  console.log('  output:', manifest.outputDir);
  console.log('  manifest:', JSON.stringify(manifest, null, 2));
  process.exit(0);
}

mkdirSync(epDir, { recursive: true });
writeFileSync(join(epDir, 'episode.json'), JSON.stringify(manifest, null, 2) + '\n');

if (pipeline === 'remotion') {
  mkdirSync(pubDir, { recursive: true });
  writeFileSync(join(epDir, 'episode_script.md'), scriptTemplate);
  writeFileSync(join(epDir, 'regions.json'), '{}\n');
  writeFileSync(join(epDir, 'word_timestamps.json'), JSON.stringify([
    {text:'Xin', start_s:0.1, dur_s:0.4}, {text:'chào', start_s:0.5, dur_s:0.5},
  ], null, 2) + '\n');
} else {
  writeFileSync(join(epDir, 'story.json'), JSON.stringify(storyTemplate, null, 2) + '\n');
  writeFileSync(join(epDir, 'words.json'), '[]\n');
}

console.log(`Created ${pipeline} episode: ${episodeId}`);
console.log(`  Source: episodes/${episodeId}/`);
if (pipeline === 'remotion') {
  console.log(`  Assets: public/episodes/${episodeId}/`);
  console.log('  Mốc nháp. Thêm vo.wav 48 kHz, thay lời, thời lượng và mốc từ trước khi dựng.');
  console.log(`  Next:   pnpm produce validate ${episodeId}`);
} else {
  console.log('  Khung biên tập. Cần bổ sung lời, cảnh và bộ dựng riêng trước khi xuất phim.');
  console.log(`  Output: out/episodes/${episodeId}/`);
  console.log(`  Cache:  .cache/director/${episodeId}/`);
}
