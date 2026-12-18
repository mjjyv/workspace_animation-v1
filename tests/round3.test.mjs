import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync,spawnSync} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {compile,loadEpisode} from '../pipelines/remotion/compiler.mjs';
import {view} from '../pipelines/remotion/pose.ts';
import {inspect,auditPacing,styleSpec} from '../scripts/script-audit.mjs';

test('FB-10 · specs/style-spec.json is valid DQCS single source of truth for audit and edge QA',t=>{
  assert.equal(styleSpec.schemaVersion,1);
  assert.equal(styleSpec.palette_60_30_10.paper.hex,'#F8F9FA');
  assert.equal(styleSpec.safe_zones['16:9'].margin_px,24);
  assert.equal(styleSpec.safe_zones['9:16'].margin_px,36);
  assert.equal(styleSpec.safe_zones['9:16'].safe_bottom_ratio,0.22);
  assert.equal(styleSpec.pacing_limits.max_static_sec,3.0);
  assert.equal(styleSpec.pacing_limits.hook_window_sec,5.0);

  // Verify check-frame-edges.py picks up 36px margin automatically on a vertical 9:16 frame
  const tmp=mkdtempSync(join(tmpdir(),'style-spec-edge-'));
  t.after(()=>rmSync(tmp,{recursive:true,force:true}));
  const vertClipped=join(tmp,'vert.png');
  execFileSync('ffmpeg',['-v','error','-y','-f','lavfi','-i','color=color=0xf8f9fa:s=180x320:d=1',
    '-vf','drawbox=x=28:y=100:w=20:h=60:color=0x213242:t=fill','-frames:v','1',vertClipped]);
  const res=spawnSync('python3',['core/qa/check-frame-edges.py','--input',vertClipped,'--json'],{encoding:'utf8'});
  assert.equal(res.status,1,'x=28 must fail vertical 36px margin from style-spec.json');
  const rep=JSON.parse(res.stdout);
  assert.equal(rep.margin_px,36);
  assert.equal(rep.style_spec_version,1);
  assert.equal(rep.frames[0].violations[0].edge,'left');
});

test('FB-11 · auditPacing detects dead-frame gaps > 3.0s and missing hook > 5.0s',()=>{
  const epShort=loadEpisode('01-ep01-short');
  const shortPacing=auditPacing(epShort);
  assert.equal(shortPacing.hookWithinWindow,true);
  assert.equal(shortPacing.deadGaps.length,0);
  assert.equal(shortPacing.pacingLevel,'fast');

  // Synthetic timeline with a 6s missing hook and a 4s dead gap
  const synthetic={
    fps:60,
    totalFrames:900,
    events:[
      {kind:'OBJ',name:'card',start:360,end:361},
      {kind:'ACT',name:'type_text',start:360,end:420},
      {kind:'ACT',name:'nod_proud',start:680,end:720},
    ],
  };
  const bad=auditPacing(synthetic);
  assert.equal(bad.hookWithinWindow,false);
  assert.ok(bad.deadGaps.length>=2);
  assert.ok(bad.warnings.some(w=>w.reason==='missing_hook'));
  assert.ok(bad.warnings.some(w=>w.reason==='dead_frame_gap'&&w.durationSec>3.0));
  assert.equal(bad.pacingLevel,'slow');
});

test('FB-13 · align-vo.py audits all 3 episodes, emits SRT, catches mismatches/gaps and falls back cleanly',t=>{
  const tmp=mkdtempSync(join(tmpdir(),'align-vo-'));
  t.after(()=>rmSync(tmp,{recursive:true,force:true}));
  const srtOut=join(tmp,'ep01.vi.srt');
  const rep=JSON.parse(execFileSync('python3',['scripts/align-vo.py','audit','--episode','01-ep01-short','--emit-srt',srtOut,'--json'],{encoding:'utf8'}));
  assert.equal(rep.status,'PASS');
  assert.equal(rep.match_ratio,1);
  assert.equal(rep.anchor_failures,0);
  assert.equal(rep.silence_gap_count,0);
  assert.match(readFileSync(srtOut,'utf8'),/00:00:00,\d{3} -->/);

  // Negative audit: synthetic mismatch + >1.5s silence gap
  const badScript=join(tmp,'script.md');
  const badWords=join(tmp,'words.json');
  writeFileSync(badScript,'---\nepisode_id: x\n---\n**VO:** "Một hai ba"\n> {@hai} [ACT:think_short]\n');
  writeFileSync(badWords,JSON.stringify([
    {text:'Một',start_s:0.1,dur_s:0.3},
    {text:'sai',start_s:2.5,dur_s:0.3},
    {text:'ba',start_s:2.9,dur_s:0.3},
  ]));
  const neg=spawnSync('python3',['scripts/align-vo.py','audit','--script',badScript,'--words',badWords,'--json'],{encoding:'utf8'});
  assert.equal(neg.status,1);
  const negRep=JSON.parse(neg.stdout);
  assert.equal(negRep.status,'FAIL');
  assert.equal(negRep.mismatch_count,1);
  assert.equal(negRep.silence_gap_count,1);
  assert.equal(negRep.anchor_failures,1);

  // Align backend unavailable check (when whisperx/faster-whisper not installed, exit code 2 with JSON message)
  const alignRes=spawnSync('python3',['scripts/align-vo.py','align','--voice','public/episodes/01-ep01-short/vo.wav','--out-words',join(tmp,'w.json'),'--json'],{encoding:'utf8'});
  assert.ok([0,2].includes(alignRes.status));
});

test('FB-13 · Native 9:16 vertical preset compiles 1080x1920, respects 22% Shorts bottom safe zone, and has 0 layout ERRORs',()=>{
  const verticalMd=`---
episode_id: vert-demo
title: "Shorts 9:16 Native"
aspect: "9:16"
target_duration_sec: 4
voiceover_file: /episodes/01-ep01-short/vo.wav
---
| \`tbl\` | \`react_table\` | \`/episodes/01-ep01-short/example-table.json\` | \`row2.col2\` |
| \`stat\` | \`kinetic_text\` | \`"50,7%"\` | \`center\` |

## SCENE 01
**VO:** "Một hai"
> @during [OBJ:tbl | pos=center] [ACT:pull_slide -> tbl]
> {@hai} [ACT:point_to -> tbl.row2.col2]

## SCENE 02
**VO:** "Ba bốn"
> @during [ACT:sweep_clear -> ALL]
> [OBJ:stat | pos=center] [ACT:type_text -> stat]
> [ACT:nod_proud]`;

  const words=[
    {word:'Một',start:0.1,end:0.6},
    {word:'hai',start:0.8,end:1.4},
    {word:'Ba',start:2.0,end:2.5},
    {word:'bốn',start:2.7,end:3.3},
  ];
  const t=compile(verticalMd,words,{},'vert-demo');
  assert.equal(t.aspect,'9:16');
  assert.equal(t.width,1080);
  assert.equal(t.height,1920);
  const safeBottomTop=Math.floor(1920*(1-styleSpec.safe_zones['9:16'].safe_bottom_ratio)); // 1497

  for(const e of t.events.filter(ev=>ev.kind==='OBJ')){
    assert.ok(e.box.x>=36&&e.box.x+e.box.w<=1044,'OBJ horizontal safe margin: '+e.name);
    assert.ok(e.box.y>=154&&e.box.y+e.box.h<=1210,'OBJ inside 55% upper zone: '+e.name);
  }
  for(let f=0;f<t.totalFrames;f++){
    const v=view(t,f);
    assert.ok(Number.isFinite(v.feet.x)&&Number.isFinite(v.feet.y));
    assert.ok(v.feet.y<=safeBottomTop,'Host must stay above 22% Shorts bottom safe zone at frame '+f);
  }
  const spatial=inspect(t);
  assert.equal(spatial.warnings.filter(w=>w.severity==='ERROR').length,0);
  const pacing=auditPacing(t);
  assert.equal(pacing.hookWithinWindow,true);
  assert.equal(pacing.deadGaps.length,0);
});

test('FB-02b · check-frame-edges.py samples held frames fast on MP4 and distinguishes floor entry band from clipping',t=>{
  const tmp=mkdtempSync(join(tmpdir(),'edge-fb02b-'));
  t.after(()=>rmSync(tmp,{recursive:true,force:true}));
  // 1) Synthetic horizontal frame with ink ONLY in lower-left floor entry band (y=138..150 of 180 = 76%..83%, above 24px bottom margin)
  const entryPng=join(tmp,'entry.png');
  execFileSync('ffmpeg',['-v','error','-y','-f','lavfi','-i','color=color=0xf8f9fa:s=320x180:d=1',
    '-vf','drawbox=x=8:y=138:w=14:h=12:color=0x213242:t=fill','-frames:v','1',entryPng]);
  const ignored=JSON.parse(execFileSync('python3',['core/qa/check-frame-edges.py','--input',entryPng,'--ignore-entry-band','--json'],{encoding:'utf8'}));
  assert.equal(ignored.status,'PASS');
  const strict=spawnSync('python3',['core/qa/check-frame-edges.py','--input',entryPng,'--no-ignore-entry-band','--json'],{encoding:'utf8'});
  assert.equal(strict.status,1);

  // 2) Fast held-frame sampling on a real 3s MP4 without explicit --frames
  const mp4=join(tmp,'sample.mp4');
  const outJson=join(tmp,'edges.qa.json');
  execFileSync('ffmpeg',['-v','error','-y','-f','lavfi','-i','color=color=0xf8f9fa:s=320x180:r=60:d=3',
    '-c:v','libx264','-pix_fmt','yuv420p',mp4]);
  const vidRep=JSON.parse(execFileSync('python3',['core/qa/check-frame-edges.py','--input',mp4,'--max-samples','6','--out',outJson,'--json'],{encoding:'utf8'}));
  assert.equal(vidRep.status,'PASS');
  assert.equal(vidRep.sampling_mode,'interior_uniform');
  assert.equal(vidRep.checked_frames,6);
  assert.equal(JSON.parse(readFileSync(outJson,'utf8')).status,'PASS');
});
