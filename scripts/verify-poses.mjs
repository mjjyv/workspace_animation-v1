import {createHash} from 'node:crypto';
import {loadEpisode} from '../pipelines/remotion/compiler.mjs';
import {view} from '../pipelines/remotion/pose.ts';
import {renderFrame} from '../pipelines/director/frames.mjs';
import {render} from '../pipelines/motion/stage.mjs';
import {drawHost} from './fallow-host.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

// Reviewed source at commit 0650a8e. The check deliberately cannot regenerate its own oracle.
const baseline=JSON.parse(readFileSync('tests/fallow-baseline.json','utf8'));
const output={};
function collect(name,count,fn){
 const h=createHash('sha256');
 for(let i=0;i<count;i++){
  const frame=fn(i);
  if(/NaN|Infinity/.test(frame)) throw Error(name+' '+i);
  h.update(frame);
 }
 output[name]={frames:count,hash:h.digest('hex')};
 console.log(name,output[name]);
}
for(const id of ['01-ep01-short','00-ep00-test']){
 const t=loadEpisode(id);
 collect(id,t.totalFrames,f=>{
  const v=view(t,f);
  return JSON.stringify([v.zoom,v.cam,v.scale,v.feet,v.dir,v.aim,v.tip,v.butt,v.clear,v.layers,v.marks])+drawHost(v,f);
 });
}
collect('motion',4320,i=>render(1+Math.floor(i/360),(i%360)*6/360));
collect('director',5340,i=>renderFrame(i));
assert.deepEqual(output,baseline,'A reviewed drawing or timeline has changed');
