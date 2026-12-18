import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {openSync,closeSync,mkdtempSync,cpSync,rmSync,symlinkSync,readFileSync,existsSync,appendFileSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {validate} from '../pipelines/director/timeline.mjs';
import {room} from '../episodes/02-ep01-long/scenes/opening.mjs';

function fixture(t) {
  const dir=mkdtempSync(join(tmpdir(),'media v2-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  for(const name of ['scripts','pipelines/remotion','core/fallow','specs/registries',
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
