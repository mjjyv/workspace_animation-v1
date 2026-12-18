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
  for(const name of ['scripts/episode-new.mjs','pipelines/remotion','core/fallow','specs/registries',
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
