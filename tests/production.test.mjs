import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {openSync,closeSync,mkdtempSync,cpSync,rmSync,symlinkSync,readFileSync,writeFileSync,mkdirSync,existsSync,appendFileSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {validate} from '../pipelines/director/timeline.mjs';
import {room} from '../episodes/02-ep01-long/scenes/opening.mjs';

function fixture(t) {
  const dir=mkdtempSync(join(tmpdir(),'media v2-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  for(const name of ['scripts','pipelines/remotion','core/fallow','core/qa','specs/registries',
      'public/assets','public/fonts','pnpm-lock.yaml','episodes/01-ep01-short','public/episodes/01-ep01-short']){
    cpSync(name,join(dir,name),{recursive:true});
  }
  const run=(...args)=>{
    const log=join(dir,'stdout.log');
    const fd=openSync(log,'w');
    try {execFileSync(process.execPath,args,{cwd:dir,stdio:['ignore',fd,'inherit']});}
    finally {closeSync(fd);}
    return readFileSync(log,'utf8');
  };
  return {dir,run};
}

test('New episode templates validate in a separate workspace, including titles with quotes',t=>{
  const {dir,run}=fixture(t);
  run('scripts/episode-new.mjs','sample','--dry-run');
  assert.equal(existsSync(join(dir,'episodes/02-sample')),false);
  run('scripts/episode-new.mjs','sample','--title=Bài "mới"');
  const audio=join(dir,'public/episodes/02-sample/vo.wav');
  execFileSync('ffmpeg',['-v','error','-f','lavfi','-i','sine=duration=2:sample_rate=48000',audio],{stdio:'inherit'});
  // Run the actual compiler with the fixture as working directory.
  symlinkSync(new URL('../node_modules',import.meta.url),join(dir,'node_modules'),'dir');
  assert.match(run('pipelines/remotion/produce.mjs','validate','02-sample'),/240 frames/);
  run('scripts/episode-new.mjs','long','--pipeline=director');
  validate(JSON.parse(readFileSync(join(dir,'episodes/03-long/story.json'))),{room});
});

test('A scene edit invalidates its ProRes key without touching the reviewed episode',t=>{
  const {dir,run}=fixture(t);
  const key=()=>run('--input-type=module','-e',`
    import {loadEpisode} from '${new URL('../pipelines/remotion/compiler.mjs',import.meta.url)}';
    import {pictureKey} from '${new URL('../pipelines/remotion/picture-key.mjs',import.meta.url)}';
    console.log(pictureKey(loadEpisode('01-ep01-short')));`);
  const before=key();
  appendFileSync(join(dir,'episodes/01-ep01-short/scenes/Birthday.tsx'),'\\n// test');
  assert.notEqual(key(),before);
});

test('Automated CLI validates before delivery, never overwrites and leaves reviewed inputs untouched',t=>{
  const {dir,run}=fixture(t);
  symlinkSync(new URL('../node_modules',import.meta.url),join(dir,'node_modules'),'dir');
  const args=['scripts/episode-new.mjs','Đồng hồ','--voice=public/episodes/01-ep01-short/vo.wav',
    '--words=episodes/01-ep01-short/word_timestamps.json'];
  const source=join(dir,'episodes/01-ep01-short/episode_script.md');
  const before=readFileSync(source);
  assert.match(run(...args,'--dry-run'),/02-dong-ho/);
  assert.equal(existsSync(join(dir,'episodes/02-dong-ho')),false);
  assert.equal(existsSync(join(dir,'public/episodes/02-dong-ho')),false);
  run(...args);
  const script=join(dir,'episodes/02-dong-ho/episode_script.md');
  const draft=readFileSync(script);
  const report=JSON.parse(run('scripts/script-check.mjs','02-dong-ho','--json'));
  assert.equal(report.checkedFrames,753);
  assert.match(run('pipelines/remotion/produce.mjs','validate','02-dong-ho'),/753 frames/);
  run(...args);
  assert.ok(existsSync(join(dir,'episodes/03-dong-ho/plan.json')));
  assert.deepEqual(readFileSync(script),draft);
  assert.deepEqual(readFileSync(source),before);
});

test('Broken asset data rolls back a new episode without touching the source',t=>{
  const {dir,run}=fixture(t);
  symlinkSync(new URL('../node_modules',import.meta.url),join(dir,'node_modules'),'dir');
  const source=join(dir,'public/episodes/01-ep01-short/vo.wav');
  const before=readFileSync(source);
  appendFileSync(join(dir,'assets.json'),JSON.stringify([
    {match:'Bước',type:'chart',source:'/episodes/01-ep01-short/people.svg'},
  ]));
  assert.throws(()=>run('scripts/episode-new.mjs','bad','--assets=assets.json',
    '--voice=public/episodes/01-ep01-short/vo.wav','--words=episodes/01-ep01-short/word_timestamps.json'));
  assert.equal(existsSync(join(dir,'episodes/02-bad')),false);
  assert.equal(existsSync(join(dir,'public/episodes/02-bad')),false);
  assert.deepEqual(readFileSync(source),before);
});

test('Full-range browser preview is mastered as limited-range H.264 and passes the production gate',t=>{
  const {dir}=fixture(t);
  cpSync('core/qa',join(dir,'core/qa'),{recursive:true});
  const options={cwd:dir,stdio:'ignore'};
  execFileSync('ffmpeg',['-v','error','-f','lavfi','-i','color=white:s=960x540:r=60:d=2',
    '-vf','scale=out_range=pc','-threads','2','-c:v','libx264','-color_range','pc','input.mp4'],options);
  execFileSync('ffmpeg',['-v','error','-f','lavfi','-i','sine=duration=2:sample_rate=48000','public/tone.wav'],options);
  appendFileSync(join(dir,'props.json'),JSON.stringify({timeline:{
    meta:{voiceover_file:'/tone.wav'},fps:60,totalFrames:120,cues:[],events:[],
  }}));
  execFileSync('python3',['pipelines/remotion/master.py','.','input.mp4','preview'],options);
  const qa=JSON.parse(readFileSync(join(dir,'preview.qa.json')));
  assert.equal(qa.status,'PASS');
  assert.equal(qa.pix_fmt,'yuv420p');
  assert.equal(qa.video.frame_count,120);
  assert.ok(existsSync(join(dir,'preview.mp4')));
});

test('Remotion master reuses cached picture.mov and keeps audio intermediates out of out/episodes',t=>{
  const {dir,run}=fixture(t);
  symlinkSync(new URL('../node_modules',import.meta.url),join(dir,'node_modules'),'dir');
  run('scripts/episode-new.mjs','cache-reuse');
  const epId='02-cache-reuse';
  const audio=join(dir,'public/episodes',epId,'vo.wav');
  execFileSync('ffmpeg',['-v','error','-f','lavfi','-i','sine=frequency=440:duration=4:sample_rate=48000',audio],{stdio:'inherit'});
  const key=run('--input-type=module','-e',`
    import {loadEpisode} from './pipelines/remotion/compiler.mjs';
    import {pictureKey} from './pipelines/remotion/picture-key.mjs';
    console.log(pictureKey(loadEpisode('${epId}')));`).trim();
  const cacheDir=join(dir,'.cache/remotion',epId);
  mkdirSync(cacheDir,{recursive:true});
  execFileSync('ffmpeg',['-v','error','-f','lavfi','-i','color=color=0xf8f9fa:s=1920x1080:r=60:d=4',
    '-c:v','prores_ks','-profile:v','2','-pix_fmt','yuv422p10le',join(cacheDir,'picture.mov')],{stdio:'inherit'});
  writeFileSync(join(cacheDir,'picture.json'),JSON.stringify({key,frames:240},null,2));
  run('pipelines/remotion/produce.mjs','master',epId);
  const outDir=join(dir,'out/episodes',epId);
  assert.ok(existsSync(join(outDir,'episode_final.mp4')));
  assert.equal(JSON.parse(readFileSync(join(outDir,'episode_final.qa.json'))).status,'PASS');
  for(const tempFile of ['picture.mov','picture.json','vo_normalized.wav','premix.wav','mix.wav']){
    assert.equal(existsSync(join(outDir,tempFile)),false,tempFile+' must stay out of out/episodes');
  }
  for(const tempFile of ['picture.mov','picture.json','vo_normalized.wav','premix.wav','mix.wav']){
    assert.ok(existsSync(join(cacheDir,tempFile)),tempFile+' must live in .cache/remotion');
  }
});

test('cache:prune defaults to dry-run and protects active episode caches when applying',t=>{
  const dir=mkdtempSync(join(tmpdir(),'cache-prune-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  mkdirSync(join(dir,'episodes/01-ep01-short'),{recursive:true});
  mkdirSync(join(dir,'episodes/02-ep01-long'),{recursive:true});
  mkdirSync(join(dir,'out/releases'),{recursive:true});
  writeFileSync(join(dir,'out/releases/media-content-v2-phase1.zip'),'zip');
  for(const rel of [
    '.cache/remotion/01-ep01-short/picture.mov',
    '.cache/remotion/99-removed/picture.mov',
    '.cache/director/02-ep01-long/00.mp4',
    '.cache/verify-deadbeef/tmp.txt',
    '.cache/phase1/stage.bin',
  ]){
    const p=join(dir,rel);
    mkdirSync(join(p,'..'),{recursive:true});
    writeFileSync(p,'0123456789');
  }
  const dry=JSON.parse(execFileSync(process.execPath,['scripts/cache-prune.mjs','--dry-run','--json','--root='+dir],{encoding:'utf8'}));
  assert.equal(dry.mode,'dry-run');
  assert.equal(dry.removed.length,0);
  assert.ok(existsSync(join(dir,'.cache/verify-deadbeef')));
  assert.ok(existsSync(join(dir,'.cache/phase1')));
  const applied=JSON.parse(execFileSync(process.execPath,['scripts/cache-prune.mjs','--apply','--json','--root='+dir],{encoding:'utf8'}));
  assert.equal(applied.mode,'apply');
  assert.deepEqual(applied.removed.sort(),['.cache/phase1','.cache/remotion/99-removed','.cache/verify-deadbeef']);
  assert.equal(existsSync(join(dir,'.cache/verify-deadbeef')),false);
  assert.equal(existsSync(join(dir,'.cache/phase1')),false);
  assert.equal(existsSync(join(dir,'.cache/remotion/99-removed')),false);
  assert.ok(existsSync(join(dir,'.cache/remotion/01-ep01-short/picture.mov')));
  assert.ok(existsSync(join(dir,'.cache/director/02-ep01-long/00.mp4')));
});

test('Unified episode.json schema across all 3 reviewed episodes and newly scaffolded episodes',t=>{
  for(const [id,pipeline] of [['00-ep00-test','remotion'],['01-ep01-short','remotion'],['02-ep01-long','director']]){
    const m=JSON.parse(readFileSync(`episodes/${id}/episode.json`,'utf8'));
    assert.equal(m.schemaVersion,1);
    assert.equal(m.id,id);
    assert.equal(m.pipeline,pipeline);
    assert.equal(typeof m.status,'string');
    assert.equal(typeof m.audioRights?.status,'string');
    assert.equal(m.outputDir,`out/episodes/${id}`);
    assert.equal(m.cacheDir,`.cache/${pipeline}/${id}`);
  }
  const {dir,run}=fixture(t);
  run('scripts/episode-new.mjs','schema-check');
  const created=JSON.parse(readFileSync(join(dir,'episodes/02-schema-check/episode.json'),'utf8'));
  assert.equal(created.schemaVersion,1);
  assert.equal(created.status,'DRAFT');
  assert.equal(created.audioRights.status,'PENDING');
  assert.equal(created.cacheDir,'.cache/remotion/02-schema-check');
});

test('signoff.mjs separates TECH_PASS from APPROVED and invalidates approval if MP4 changes',t=>{
  const dir=mkdtempSync(join(tmpdir(),'signoff-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  mkdirSync(join(dir,'episodes/01-demo'),{recursive:true});
  mkdirSync(join(dir,'out/episodes/01-demo'),{recursive:true});
  writeFileSync(join(dir,'episodes/01-demo/episode.json'),JSON.stringify({schemaVersion:1,id:'01-demo',pipeline:'remotion'}));
  const mp4=join(dir,'out/episodes/01-demo/episode_final.mp4');
  writeFileSync(mp4,'video-v1');
  const sha1=execFileSync('python3',['-c',`import hashlib,pathlib;print(hashlib.sha256(pathlib.Path(${JSON.stringify(mp4)}).read_bytes()).hexdigest())`],{encoding:'utf8'}).trim();
  writeFileSync(join(dir,'out/episodes/01-demo/episode_final.qa.json'),JSON.stringify({status:'PASS',sha256:sha1}));

  const synced=JSON.parse(execFileSync(process.execPath,['scripts/signoff.mjs','sync','01-demo','--json','--root='+dir],{encoding:'utf8'}))[0];
  assert.equal(synced.technicalStatus.status,'PASS');
  assert.equal(synced.editorialStatus.status,'PENDING');
  assert.throws(()=>execFileSync(process.execPath,['scripts/signoff.mjs','check','01-demo','--require-approved','--root='+dir],{stdio:'ignore'}));
  assert.throws(()=>execFileSync(process.execPath,['scripts/signoff.mjs','approve','01-demo','--reviewer=QA','--mute-ok','--root='+dir],{stdio:'ignore'}));

  execFileSync(process.execPath,['scripts/signoff.mjs','approve','01-demo','--reviewer=QA','--mute-ok','--whitespace-ok','--audio-licensed','--root='+dir],{stdio:'ignore'});
  const checked=JSON.parse(execFileSync(process.execPath,['scripts/signoff.mjs','check','01-demo','--require-approved','--json','--root='+dir],{encoding:'utf8'}));
  assert.equal(checked.ok,true);
  assert.equal(checked.results[0].editorialStatus,'APPROVED');

  writeFileSync(mp4,'video-v2-changed');
  const sha2=execFileSync('python3',['-c',`import hashlib,pathlib;print(hashlib.sha256(pathlib.Path(${JSON.stringify(mp4)}).read_bytes()).hexdigest())`],{encoding:'utf8'}).trim();
  writeFileSync(join(dir,'out/episodes/01-demo/episode_final.qa.json'),JSON.stringify({status:'PASS',sha256:sha2}));
  const resynced=JSON.parse(execFileSync(process.execPath,['scripts/signoff.mjs','sync','01-demo','--json','--root='+dir],{encoding:'utf8'}))[0];
  assert.equal(resynced.technicalStatus.status,'PASS');
  assert.equal(resynced.editorialStatus.status,'PENDING');
});
