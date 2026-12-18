import {test} from 'node:test';
import assert from 'node:assert/strict';
import {story,validate,current,probability,percent,atWord,chapterRanges,words} from '../pipelines/director/timeline.mjs';
import {renderFrame} from '../pipelines/director/frames.mjs';
import {graph} from '../episodes/02-ep01-long/scenes/explain.mjs';
const layouts=Object.fromEntries(story.shots.map(s=>[s.layout,true]));
test('Timeline is gapless, frame aligned and navigable in either direction',()=>{
 validate(story,layouts);
 const spans=chapterRanges(story);
 assert.equal(spans.length,4);
 assert.equal(spans.reduce((n,c)=>n+c.end-c.start,0),5340);
 for(const [idx,s] of story.shots.entries()){
   const frame=Math.round(s.at*60);
   assert.equal(current(story.shots,frame/60).title,s.title);
   if(idx)assert.equal(current(story.shots,(frame-1)/60),story.shots[idx-1]);
   const pic=renderFrame(frame);
   assert.doesNotMatch(pic,/NaN|Infinity|undefined/);
   assert.equal(pic,renderFrame(frame));
 }
 assert.throws(()=>renderFrame(5340));
 assert.throws(()=>renderFrame(-1));
});
test('Reject unknown layouts, duplicate starts and out-of-shot thumbnails',()=>{
 for(const patch of [{at:0},{layout:'missing'},{poster:19},{at:4.551}]){
   const broken=structuredClone(story);
   Object.assign(broken.shots[1],patch);assert.throws(()=>validate(broken,layouts));
 }
});
test('The same corpus anchors the question, answer and conclusion',()=>{
 assert.equal(words.length,295);
 assert.equal(atWord('trùng đúng'),415/60);
 assert.equal(atWord('Đáp án'),1188/60);
 assert.equal(atWord('mọi kết nối'),5218/60);
 assert.throws(()=>atWord('bất kỳ cặp',60));
});
test('Birthday probabilities and actual undirected edge counts agree',()=>{
 assert.equal(probability(1).match,0);
 assert.equal(probability(23).pairs,253);
 assert.equal(percent(probability(23).distinct),'49,3%');
 assert.equal(percent(probability(23).match),'50,7%');
 assert.equal(percent(probability(70).match),'99,9%');
 assert.throws(()=>probability(-1));
 const count=links=>(graph(55,{relocate:1,spokes:22,links,portraits:0}).match(/stroke="#75ada7"/g)??[]).length;
 assert.equal(count(0),22);assert.equal(count(231),253);
});
test('No moving idle loop and no lost or telescoping pointer on held poses',()=>{
 const tip=f=>renderFrame(f).match(/data-tip="([^"]+)"/)?.[1];
 assert.equal(tip(509),tip(546));
 for(let i=0;i<5340;i+=13){
  const value=tip(i);
  if(!value)continue;
  const [x,y,X,Y,s]=value.split(' ').map(Number);
  assert.ok(X>10&&X<1190&&Y>10&&Y<660);
  assert.ok(Math.abs(Math.hypot(X-x,Y-y)-145*s)<.001);
 }
});
test('A note is placed on the first frame where each new line reaches its target',async()=>{
 const {landings,spokeCount}=await import('../pipelines/director/timeline.mjs');
 assert.equal(landings.length,22);
 for(const [i,t] of landings.entries()){
   assert.ok(spokeCount(t-1/story.fps)<i+1);
   assert.ok(spokeCount(t)>=i+1);
 }
});
test('Baton stays outside the skull and moves continuously within a camera setup',()=>{
 let prev;
 for(let f=0;f<story.duration*story.fps;f++){
  const svg=renderFrame(f);
  const tip=svg.match(/data-tip="([^"]+)"/), pose=svg.match(/data-pose="([^"]+)"/);
  assert.equal(Boolean(tip),Boolean(pose),'actor and prop at frame '+f);
  if(!pose){prev=null;continue}
  const [x,y,X,Y,s]=tip[1].split(' ').map(Number),[hx,hy]=pose[1].split(' ').map(Number);
  const dx=X-x,dy=Y-y;
  const p=Math.max(0,Math.min(1,((hx-x)*dx+(hy-y)*dy)/(dx*dx+dy*dy)));
  assert.ok(Math.hypot(x+p*dx-hx,y+p*dy-hy)>79*s,'skull intersection at '+f);
  assert.ok(hx-75*s>18&&hx+75*s<1182&&hy-75*s>18,'head clipped at '+f);
  if(prev&&prev.s===s)assert.ok(Math.hypot(prev.X-X,prev.Y-Y)<18,'jump at '+f);
  prev={X,Y,s};
 }
});
