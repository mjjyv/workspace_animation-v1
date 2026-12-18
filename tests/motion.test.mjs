import test from 'node:test';
import assert from 'node:assert/strict';
import {actor,walk,pose} from '../core/svg-rig/rig.mjs';
import {render,catalog} from '../pipelines/motion/stage.mjs';
import {inspect} from '../pipelines/motion/inspect.mjs';
import {headArt} from '../core/fallow/head.ts';
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
test('Motion • a stationary presenter blinks without rocking',()=>{
  const o={x:335,y:530,s:.92},a=pose(0,o);
  for(let f=1;f<360;f++){
    const b=pose(f/60,o);
    for(const key of ['hip','head','shoulder','front','back','legs'])assert.deepEqual(b[key],a[key]);
  }
  assert.ok(pose(1.31,o).blink<.1);
  assert.equal(headArt(1,0,1),headArt(1,0,0));
});
test('Motion • a shoe holds its world position on forward, reverse and sloped walks',()=>{
  for(const [from,to,dir,slope] of [[108,923,1,0],[954,300,-1,0],[331,188,1,0],[143,893,1,-.263]]){
    const s=.73;
    let previous;
    for(let f=0;f<361;f++){
      const t=f/60,step=walk(t,.2,5.8,from,to,s);
      const v=actor(t,{...step,dir,s,y:577+slope*step.x,slope});
      assert.ok(v.feet.some(([x,y])=>Math.abs(y-577-slope*x)<1e-5));
      if(previous){
        // Between samples that straddle touchdown, the support changes feet.
        const transfer=step.stride.step!==previous.step;
        if(transfer)assert.ok(v.feet.every((foot,i)=>Math.abs(foot[0]-previous.feet[i][0])<.05),'horizontal slide during transfer '+f);
        else assert.ok(v.feet.some((foot,i)=>dist(foot,previous.feet[i])<1e-4),'sliding at '+f);
      }
      previous={feet:v.feet,step:step.stride.step};
    }
  }
});
test('Motion • seat contact and reach in both directions',()=>{
  for(const dir of [-1,1]){
    const o={x:500,y:550,s:.8,dir,sit:1,hand:[500+94*dir,344]};
    const a=actor(2,o);
    assert.ok(dist(a.hand,o.hand)<.0001);
    assert.deepEqual(a.hip,[500,474]);
    const p=pose(2,o);
    assert.ok(Math.abs(dist(p.front.hand,p.front.elbow)-82)<1e-5);
    assert.ok(Math.abs(dist(p.front.elbow,p.shoulder)-82)<1e-5);
  }
});
test('Motion • all 12 paths change position, keep the head on stage and have no single-frame joint jumps',()=>{
  assert.equal(catalog.length,12);
  for(const {id} of catalog){
    const q=inspect(id);
    assert.ok(q.travel>=120&&q.minHeadY>80,JSON.stringify(q));
    const limits=[7,7,21,18,14,14,15,15];
    q.changes.forEach(([v,f],i)=>assert.ok(v<limits[i],id+' · joint '+i+' · '+f));
    assert.notEqual(render(id,0),render(id,0,{entry:20}));
    const skeleton=svg=>svg.match(/data-pose="([^"]+)"/)[1];
    assert.equal(skeleton(render(id,5.8)),skeleton(render(id,5.8,{entry:20})));
    assert.equal(render(id,2.2),render(id,2.2));
  }
});
test('Motion • hand locks on the illustrated props',()=>{
  for(const [id,t,x,y] of [[9,1.9,478,307],[10,1.89,623,354],[12,1.44,464,354]]){
    const pose=render(id,t).match(/data-pose="([^"]+)"/)[1].split(' ').map(Number);
    assert.ok(dist(pose.slice(4,6),[x,y])<.1,id+' missed its contact');
  }
});
test('Motion • mirrored labels retain reading direction',()=>{
  assert.match(render(3,4,{mirror:true}),/<text transform="translate\([^"]+\) scale\(-1 1\)"/);
});
