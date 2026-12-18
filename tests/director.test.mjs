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
test('Director --episode builds and delivers a secondary episode without touching 02-ep01-long',async(t)=>{
  const {execFileSync,spawnSync}=await import('node:child_process');
  const {cpSync,existsSync,mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync}=await import('node:fs');
  const {createHash}=await import('node:crypto');
  const {join}=await import('node:path');
  const {tmpdir}=await import('node:os');
  const dir=mkdtempSync(join(tmpdir(),'director-ep-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  for(const p of ['core','pipelines/director','public/fonts','episodes/02-ep01-long']){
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
  for(const f of ['fallow.mp4','qa.json','fallow.vi.srt','index.html','storyboard.png','pixels.json','film.json']){
    assert.ok(existsSync(join(outDir,f)),'missing '+f);
  }
  assert.ok(existsSync(outMix));
  assert.equal(JSON.parse(readFileSync(join(outDir,'qa.json'),'utf8')).status,'PASS');
  assert.equal(JSON.parse(readFileSync(join(outDir,'pixels.json'),'utf8')).status,'PASS');
  assert.match(readFileSync(join(outDir,'fallow.vi.srt'),'utf8'),/Xin chào Việt Nam/);
  assert.equal(hashOf(join(dir,'out/episodes/02-ep01-long/sentinel.txt')),sentinelBefore);
  assert.equal(hashOf(join(dir,'episodes/02-ep01-long/story.json')),storyBefore);

  // Verify build.py rejects unsupported glyphs during --validate-only
  const badStory=JSON.parse(readFileSync(join(epDir,'story.json'),'utf8'));
  badStory.title='Lỗi glyph 🚀';
  writeFileSync(join(epDir,'story.json'),JSON.stringify(badStory,null,2));
  const badRun=spawnSync('python3',['pipelines/director/build.py','--episode',epId,'--validate-only'],{cwd:dir,encoding:'utf8'});
  assert.notEqual(badRun.status,0);
});
