#!/usr/bin/env node
/**
 * Create a new numbered episode scaffold in episodes/<nn>-<slug>/ (and public/episodes/<nn>-<slug>/ for Remotion).
 * Usage:
 *   pnpm run episode:new <slug> [--pipeline=remotion|director] [--title="..."] [--dry-run]
 *   pnpm run episode:new <slug> [--text=vo.txt] [--voice=vo.wav --words=words.json] [--assets=assets.json] [--labels=labels.json]
 */
import { existsSync, mkdirSync, readdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const args = process.argv.slice(2);

let slug = '';
let pipeline = 'remotion';
let title = '';
let dryRun = false;
const input = {};

for (const arg of args) {
  if (arg === '--dry-run') dryRun = true;
  else if (arg.startsWith('--pipeline=')) pipeline = arg.slice('--pipeline='.length);
  else if (arg.startsWith('--title=')) title = arg.slice('--title='.length);
  else if (!arg.startsWith('-') && !slug) slug = arg;
  else {
    const match = /^--(voice|words|text|labels|assets)=(.+)$/.exec(arg);
    if (!match || input[match[1]]) throw Error('Tham số không hợp lệ: '+arg);
    input[match[1]]=match[2];
  }
}

if (!slug || !['remotion', 'director'].includes(pipeline)) {
  console.error('Usage: pnpm run episode:new <slug> [--pipeline=remotion|director] [--title="..."] [--dry-run]');
  console.error('Example: pnpm run episode:new quantum-clock --pipeline=remotion');
  process.exit(1);
}

const cleanSlug = slug
  .toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('đ','d')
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
  schemaVersion: 1,
  id: episodeId,
  title: episodeTitle,
  pipeline,
  status: 'DRAFT',
  audioRights: {
    status: input.voice ? 'UNVERIFIED' : 'PENDING',
    source: pipeline === 'remotion' ? `/episodes/${episodeId}/vo.wav` : `episodes/${episodeId}/vo.wav`,
    notes: input.voice
      ? 'Đã nạp bản thu đầu vào; cần xác nhận bản quyền trước khi duyệt phát hành.'
      : 'Chưa có tệp giọng đọc WAV 48 kHz.',
  },
  createdAt: new Date().toISOString().slice(0, 10),
  outputDir: `out/episodes/${episodeId}`,
  cacheDir: `.cache/${pipeline}/${episodeId}`,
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

let draft,raw,wav;
if (Object.keys(input).length) {
  if (!!input.voice!==!!input.words||(!input.text&&!input.voice))
    throw Error('Cần --text hoặc cặp --voice và --words');
  const {plan}=await import('./automation.mjs');
  const {estimate,splitSpeech,measure}=await import('./speech.mjs');
  const transcript=input.text?readFileSync(input.text,'utf8'):undefined;
  raw=input.words?JSON.parse(readFileSync(input.words,'utf8')):estimate(transcript);
  wav=input.voice?readFileSync(input.voice):undefined;
  if (pipeline==='director') {
    if (!wav||input.assets) throw Error('Director cần WAV và mốc từ, không dùng --assets');
    const {words,beats}=splitSpeech(raw,transcript);
    const {duration}=measure(wav,words);
    const {suggest}=await import('./automation.mjs');
    const labels=input.labels?JSON.parse(readFileSync(input.labels,'utf8')):beats.map(b=>suggest(b.sentence).label);
    if (!Array.isArray(labels)||labels.length!==beats.length||labels.some(v=>typeof v!=='string'||!v.trim()||v.length>40))
      throw Error('Cần một nhãn ngắn cho mỗi nhịp');
    storyTemplate.duration=Math.ceil(duration);
    storyTemplate.shots=beats.map(({sentence,offset},i)=>{
      const at=i?Math.floor(words[offset].start*60)/60:0;
      const end=i+1<beats.length?Math.floor(words[beats[i+1].offset].start*60)/60:storyTemplate.duration;
      if(end<=at)throw Error('Hai cảnh trùng khung hình');
      const {intent,visual}=suggest(sentence);
      return {at,title:episodeTitle,layout:'room',role:intent,focus:visual,value:labels[i],anchor:offset,poster:at+(end-at)*.7};
    });
    const original=Array.isArray(raw)?raw:raw.word_segments??raw.segments.flatMap(s=>s.words);
    raw=words.map((w,i)=>({text:original[i].text??original[i].word??original[i].w,start_s:w.start,dur_s:w.end-w.start}));
    if (dryRun) console.log(JSON.stringify(storyTemplate,null,2));
  } else draft=plan({id:episodeId,title:episodeTitle,raw,wav,transcript,
    assets:input.assets?JSON.parse(readFileSync(input.assets,'utf8')):undefined,
    labels:input.labels?JSON.parse(readFileSync(input.labels,'utf8')):undefined});
}
if (dryRun) {
  if (draft) console.log(draft.md,JSON.stringify(draft.decisions,null,2));
  console.log('[dry-run] Would create episode:', episodeId);
  console.log('  dir:', epDir);
  if (pipeline === 'remotion') console.log('  public:', pubDir);
  console.log('  output:', manifest.outputDir);
  console.log('  manifest:', JSON.stringify(manifest, null, 2));
  process.exit(0);
}

const created=[];
function reserve(dir){
  mkdirSync(join(dir,'..'),{recursive:true});
  mkdirSync(dir);
  created.push(dir);
}
function save(name,data){
  writeFileSync(join(epDir,name),JSON.stringify(data,null,2)+'\n',{flag:'wx'});
}
try {
  reserve(epDir);
  save('episode.json',manifest);
  if (pipeline==='remotion') {
    reserve(pubDir);
    writeFileSync(join(epDir,'episode_script.md'),draft?.md??scriptTemplate,{flag:'wx'});
    save('regions.json',{});
    save('word_timestamps.json',raw??[
      {text:'Xin', start_s:0.1, dur_s:0.4}, {text:'chào', start_s:0.5, dur_s:0.5},
    ]);
    if (draft&&!wav) {
      save('plan.json',{timing:'estimated',beats:draft.decisions,checkedFrames:0,skipped:'Chưa có giọng đọc'});
    } else if (draft) {
      writeFileSync(join(pubDir,'vo.wav'),wav,{flag:'wx'});
      const {loadEpisode}=await import('../pipelines/remotion/compiler.mjs');
      const {inspect}=await import('./script-audit.mjs');
      const audit=inspect(loadEpisode(episodeId));
      save('plan.json',{timing:'recorded',beats:draft.decisions,...audit});
      console.log(audit.warnings.length+' cảnh báo bố cục. Xem plan.json');
    }
  } else {
    save('story.json',storyTemplate);
    save('words.json',raw??[]);
    save('batch.json',{jobs:[{id:episodeId,pipeline}]});
    if(wav)writeFileSync(join(epDir,'vo.wav'),wav,{flag:'wx'});
  }
} catch(error) {
  for(const dir of created.reverse())rmSync(dir,{recursive:true,force:true});
  throw error;
}

console.log(`Created ${pipeline} episode: ${episodeId}`);
console.log(`  Source: episodes/${episodeId}/`);
if (pipeline === 'remotion') {
  console.log(`  Assets: public/episodes/${episodeId}/`);
  if (!wav) console.log('  Mốc nháp. Thêm vo.wav 48 kHz, thay lời, thời lượng và mốc từ trước khi dựng.');
  console.log(`  Next:   pnpm produce validate ${episodeId}`);
} else {
  if(!wav)console.log('  Bổ sung vo.wav và words.json trước khi dựng.');
  console.log(`  pnpm run batch --manifest episodes/${episodeId}/batch.json --run ${episodeId}`);
  console.log(`  Output: out/batches/${episodeId}/`);
}
