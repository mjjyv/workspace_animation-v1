import test from 'node:test';
import assert from 'node:assert/strict';
import {world,local,arm,reachArm,shortest,heldProp,dimensions} from '../core/fallow/skeleton.ts';
import {pose,walk} from '../core/svg-rig/rig.mjs';
import {poses,samplePose,salute,wonder} from '../core/fallow/actions.ts';
import {blinkAt,gazeToward,expression,expressions} from '../core/fallow/expression.ts';
import {compile} from '../pipelines/remotion/compiler.mjs';
import {view} from '../pipelines/remotion/pose.ts';
import {pointer} from '../pipelines/director/art.mjs';

const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
test('Fallow • joint lengths, coordinate transforms and rigid grips in both directions',()=>{
  const root={x:7,y:-290};
  for(const dir of [-1,1])for(const scale of [.35,.72,1,1.25]){
    const o={x:1930,y:568,scale,dir};
    near(distance(root,local(world(root,o),o)),0);
    for(const target of [root,{x:20,y:-312},{x:1200,y:530}]){
      const hip=arm(root,target,79,dir);
      near(distance(hip.elbow,hip.hand),79);
      near(distance(hip.elbow,root),79);
      for(let f=0;f<=60;f++){
        const {elbow,hand}=reachArm(root,[112,29],target,f/60,dir);
        near(distance(root,elbow),82);
        near(distance(elbow,hand),82);
        const grip=world(hand,o),angle=f-30;
        const p=heldProp(grip,angle*Math.PI/180,dimensions.baton,19,scale,dir);
        near(distance(p.tip,grip),145*scale);
        near(distance(p.butt,grip),19*scale);
        const svg=pointer({hand:[grip.x,grip.y],grip:''},scale,dir,angle);
        assert.deepEqual(svg.match(/data-tip="([^"]+)"/)[1].split(' ').map(Number),[grip.x,grip.y,p.tip.x,p.tip.y,scale]);
      }
    }
  }
  near(shortest(350,10),370);
  near(shortest(10,350),-10);
});
test('Fallow • SVG adapter preserves local skeleton, stance and finite eyes with no blink cues',()=>{
  for(const dir of [-1,1])for(let f=0;f<=120;f++){
    const t=f/60,step=walk(t,0,2,0,300,.9);
    const v=pose(t,{...step,dir,s:.9,y:540,blinks:[]});
    assert.equal(v.face.blink,1);
    assert.deepEqual(v.front.hand,[v.skeleton.front.hand.x,v.skeleton.front.hand.y]);
    assert.ok(v.skeleton.legs.some(l=>l.foot.y===0));
    assert.equal(v.skeleton.legs.length,2);
  }
});
test('Fallow • pose holds, anticipatory gaze, expressions and transitions are seekable',()=>{
  assert.equal(Object.keys(poses).length,13);
  const keys=[[1,'rest'],[2,'high'],[3,'high'],[4,'rest']];
  assert.deepEqual(samplePose(0,keys),poses.rest);
  assert.deepEqual(samplePose(2.5,keys),poses.high);
  assert.deepEqual(samplePose(5,keys),poses.rest);
  assert.ok(samplePose(1,keys).look<0);
  assert.throws(()=>samplePose(1,[[0,'rest'],[0,'bow']]));
  assert.throws(()=>samplePose(1,[[0,'missing']]));
  assert.throws(()=>samplePose(1,[]));
  assert.equal(blinkAt(2,[]),1);
  assert.ok(blinkAt(2,[2])<.1);
  assert.equal(expression(expressions.pleased).smile,1);
  assert.deepEqual(gazeToward({x:0,y:0},{x:10,y:20},1,0,2),{x:5,y:10});
  for(const gesture of [salute,wonder]){
    for(const t of [-1,0,3,4])assert.equal(gesture(t,0,1,2,3).weight,0);
    assert.equal(gesture(1.5,0,1,2,3).weight,1);
  }
});
test('Fallow • Motion and Director gestures compile as ACTs, settle and keep the pointer attached',()=>{
  const t=compile(`---
episode_id: gestures
title: Chào
target_duration_sec: 8
voiceover_file: /episodes/01-ep01-short/vo.wav
---
## SCENE 01
**VO:** "Chào"
> @during [ACT:salute]
> [ACT:wonder]
> [ACT:bow]`,[{word:'Chào',start:.25,end:.8}]);
  const [wave,idea,bow]=t.events;
  assert.deepEqual(t.events.map(e=>e.name),['salute','wonder','bow']);
  assert.equal(wave.end,idea.start);
  assert.equal(idea.end,bow.start);
  const mid=e=>view(t,Math.floor((e.start+e.end)/2));
  assert.equal(mid(wave).face.smile,1);
  assert.ok(mid(wave).back.hand.y<mid(wave).shoulder.y);
  assert.equal(mid(idea).face.surprise,.63);
  assert.ok(mid(bow).angle>10);
  const frames=Array.from({length:t.totalFrames},(_,f)=>view(t,f));
  for(let f=frames.length-1;f>=0;f--){
    const v=view(t,f);
    assert.deepEqual(v,frames[f]);
    near(distance(v.front.hand,v.tip),145);
    if(f)assert.ok(distance(v.back.hand,frames[f-1].back.hand)<22,'hand jump at '+f);
  }
  assert.equal(frames.at(-1).face.smile,0);
});
