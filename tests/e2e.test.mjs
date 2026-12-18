import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync,spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {openSync,closeSync,mkdtempSync,cpSync,rmSync,symlinkSync,readFileSync,writeFileSync,mkdirSync,existsSync,appendFileSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';

function remotionFixture(t) {
  const dir=mkdtempSync(join(tmpdir(),'media-e2e-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  for(const name of ['scripts','pipelines/remotion','core/fallow','core/qa','specs',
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

test('E2E · Full-range browser preview is mastered as limited-range H.264 and passes the production gate',t=>{
  const {dir}=remotionFixture(t);
  const options={cwd:dir,stdio:'ignore'};
  execFileSync('ffmpeg',['-v','error','-f','lavfi','-i','color=white:s=960x540:r=60:d=2',
    '-vf','scale=out_range=pc','-threads','2','-c:v','libx264','-color_range','pc','input.mp4'],options);
  execFileSync('ffmpeg',['-v','error','-f','lavfi','-i','sine=duration=2:sample_rate=48000','public/tone.wav'],options);
  appendFileSync(join(dir,'props.json'),JSON.stringify({timeline:{
    meta:{voiceover_file:'/tone.wav'},fps:60,width:1920,height:1080,totalFrames:120,cues:[],events:[],
  }}));
  execFileSync('python3',['pipelines/remotion/master.py','.','input.mp4','preview'],options);
  const qa=JSON.parse(readFileSync(join(dir,'preview.qa.json')));
  assert.equal(qa.status,'PASS');
  assert.equal(qa.pix_fmt,'yuv420p');
  assert.equal(qa.video.frame_count,120);
  assert.ok(existsSync(join(dir,'preview.mp4')));
});

test('E2E · Remotion master reuses cached picture.mov and keeps audio intermediates out of out/episodes',t=>{
  const {dir,run}=remotionFixture(t);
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

test('E2E · Director --episode builds and delivers a secondary episode without touching 02-ep01-long',t=>{
  const dir=mkdtempSync(join(tmpdir(),'director-ep-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  for(const p of ['core','pipelines/director','public/fonts','episodes/02-ep01-long','specs']){
    cpSync(p,join(dir,p),{recursive:true});
  }
  mkdirSync(join(dir,'out/episodes/02-ep01-long'),{recursive:true});
  writeFileSync(join(dir,'out/episodes/02-ep01-long/sentinel.txt'),'unchanged');
  const hashOf=p=>createHash('sha256').update(readFileSync(p)).digest('hex');
  const sentinelBefore=hashOf(join(dir,'out/episodes/02-ep01-long/sentinel.txt'));
  const storyBefore=hashOf(join(dir,'episodes/02-ep01-long/story.json'));

  const epId='09-secondary-test';
  const epDir=join(dir,'episodes',epId);
  mkdirSync(epDir,{recursive:true});
  writeFileSync(join(epDir,'story.json'),JSON.stringify({
    id:epId,title:'Tập phụ thử nghiệm',fps:60,duration:2,
    chapters:[{at:0,title:'Mở đầu'}],
    shots:[{at:0,title:'Nhịp 1',layout:'room',role:'Mở đầu',focus:'Kiểm tra đa tập',value:'23 người',anchor:0,poster:1}],
  },null,2));
  writeFileSync(join(epDir,'words.json'),JSON.stringify([
    {text:'Xin',start_s:0.1,dur_s:0.4},{text:'chào',start_s:0.55,dur_s:0.45},{text:'Việt',start_s:1.05,dur_s:0.4},{text:'Nam',start_s:1.5,dur_s:0.35},
  ],null,2));
  execFileSync('ffmpeg',['-v','error','-y','-f','lavfi','-i','sine=frequency=440:duration=2:sample_rate=48000',join(epDir,'vo.wav')]);

  execFileSync('python3',['pipelines/director/build.py','--episode',epId,'--jobs','2'],{cwd:dir,stdio:'inherit'});
  execFileSync('python3',['pipelines/director/deliver.py','--episode',epId],{cwd:dir,stdio:'inherit'});
  const outMix=join(dir,'out/episodes',epId,'custom-audio-check.wav');
  execFileSync('python3',['pipelines/director/audio.py','--episode',epId,outMix],{cwd:dir,stdio:'inherit'});

  const outDir=join(dir,'out/episodes',epId);
  for(const f of ['fallow.mp4','qa.json','edges.qa.json','fallow.vi.srt','index.html','storyboard.png','pixels.json','film.json']){
    assert.ok(existsSync(join(outDir,f)),'missing '+f);
  }
  assert.ok(existsSync(outMix));
  assert.equal(JSON.parse(readFileSync(join(outDir,'qa.json'),'utf8')).status,'PASS');
  assert.equal(JSON.parse(readFileSync(join(outDir,'edges.qa.json'),'utf8')).status,'PASS');
  assert.equal(JSON.parse(readFileSync(join(outDir,'pixels.json'),'utf8')).status,'PASS');
  assert.match(readFileSync(join(outDir,'fallow.vi.srt'),'utf8'),/Xin chào Việt Nam/);
  assert.equal(hashOf(join(dir,'out/episodes/02-ep01-long/sentinel.txt')),sentinelBefore);
  assert.equal(hashOf(join(dir,'episodes/02-ep01-long/story.json')),storyBefore);

  const badStory=JSON.parse(readFileSync(join(epDir,'story.json'),'utf8'));
  badStory.title='Lỗi glyph 🚀';
  writeFileSync(join(epDir,'story.json'),JSON.stringify(badStory,null,2));
  const badRun=spawnSync('python3',['pipelines/director/build.py','--episode',epId,'--validate-only'],{cwd:dir,encoding:'utf8'});
  assert.notEqual(badRun.status,0);
});
