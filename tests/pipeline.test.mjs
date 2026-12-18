import test from 'node:test';
import assert from 'node:assert/strict';
import {read,json,loadEpisode,compile,wordsOf,checkRegistry,fileFor,actions,presets,sfx} from '../pipelines/remotion/compiler.mjs';
import {hostScale,safeAnchor,arm,overlaps,canvasPage,chartGeometry} from '../pipelines/remotion/layout.ts';
import {view,pen,tween,sceneScale} from '../pipelines/remotion/pose.ts';
import {headArt} from '../core/fallow/head.ts';
const src=read('episodes/01-ep01-short/episode_script.md'),words=json('episodes/01-ep01-short/word_timestamps.json'),regions=json('episodes/01-ep01-short/regions.json');
const base=loadEpisode('01-ep01-short');
const demo=md=>compile(md,words,regions);
const mini=(commands,extra='',regs={})=>compile(`---
episode_id: test
title: Thử
target_duration_sec: 12
voiceover_file: /episodes/01-ep01-short/vo.wav
---
${extra}
## SCENE ONE
**VO:** "Một câu"
${commands}`,{word_segments:[{word:'Một',start:.198,end:.47},{word:'câu.',start:.49,end:.86}]},regs);
test('registries and local media',()=>{
 checkRegistry();assert.deepEqual([actions,presets,sfx].map(o=>Object.keys(o).length),[23,12,14]);
 for(const v of Object.values(sfx))assert.equal(read(fileFor(v.file)).slice(0,4),'RIFF');
 assert.throws(()=>fileFor('/assets/../package.json'));
});
test('EP01 is stable and bounded',()=>{
 assert.deepEqual(base,demo(src));assert.equal(base.totalFrames,780);
 assert.equal(base.events.length,16);assert.equal(base.cues.length,13);
 assert.ok(base.events.every(e=>e.start>=0&&e.start<e.end&&e.end<=780));
 assert.ok(base.cues.every(e=>e.sample===800*e.frame&&Math.abs(e.pitch-1)<=.05001));
});
test('start of sentence, end of sentence, word anchor and sequential commands',()=>{
 assert.equal(mini('> [ACT:think_short]').events[0].start,52);
 assert.equal(mini('> @during [ACT:think_short]').events[0].start,12);
 const t=mini('> {@câu} [ACT:think_short] *(ghi chú)*\n> [ACT:nod_proud]');
 assert.equal(t.events[0].start,29);assert.equal(t.events[1].start,t.events[0].end);
 assert.equal(base.events.find(e=>e.name==='circle_highlight').start,415);
});
test('parallel tags with SFX override and mute',()=>{
 const t=mini('> [OBJ:x | text="2"] [ACT:type_text -> x] [SFX:heavy_drag]');
 assert.equal(t.events[0].start,t.events[1].start);assert.equal(t.cues[0].key,'SFX:heavy_drag');
 assert.equal(mini('> [ACT:think_short] [SFX:NONE]').cues.length,0);
 assert.equal(mini('> [SFX:step_soft]').cues.length,1);
});
test('WhisperX and legacy timestamps, punctuation and invalid input',()=>{
 assert.deepEqual(wordsOf({segments:[{words:[{word:'Chào!',start:0,end:1}]}]}),wordsOf([{text:'CHÀO',start_s:0,dur_s:1}]));
 assert.throws(()=>wordsOf([{word:'a'}]));assert.throws(()=>demo(src.replace('Bước vào','Vào')));
 assert.throws(()=>demo(src.replace('hai mươi ba}', 'một hai}')));
});
for(const [name,cmd] of Object.entries({
 'unknown ACT':'> [ACT:blink]','unknown SFX':'> [SFX:ghost]','undeclared':'> [ACT:point_to -> missing]',
 'unknown region':'> [OBJ:a | text="abc"] [ACT:point_to -> a.ghost]',
 'tags':'> [MOT:bad]','trailing comment':'> [ACT:think_short] sai',
 'zoom reset':'> [OBJ:a | text="a"] [CAM:zoom_in -> a]\n## SCENE TWO',
 'overlap':'> [OBJ:a | text="a"] [OBJ:b | text="b"]',
 'density':'> [OBJ:a | text="a" | pos=left] [OBJ:b | text="b" | pos=right] [OBJ:c | text="c"]',
 'ambiguous anchor':'> @during {@câu} [ACT:nod_proud]',
 'conflicting action':'> [ACT:think_short] [ACT:nod_proud]',
 'after sweep':'> [OBJ:a | text="a"]\n> [ACT:sweep_clear -> ALL]\n> [ACT:point_to -> a]'
}))test('reject '+name,()=>assert.throws(()=>mini(cmd)));
test('Walk, cell geometry, seated gestures and camera events',()=>{
 const t=mini('> [ACT:walk_to -> center]\n> [OBJ:tab] [ACT:pull_heavy -> tab]\n> [ACT:sit_on -> tab.top_edge] [ACT:underline_highlight -> tab.row2.col2]\n> [CAM:pan_to -> tab.row2.col2]\n> [CAM:zoom_out]','| `tab` | `react_table` | `/episodes/01-ep01-short/example-table.json` | `row2.col2` |');
 assert.equal(t.events[4].box.x,1050);assert.equal(t.events[4].box.y,635);
 assert.ok(view(t,t.events[4].end).sitting);
});
test('No resurrected objects, exact end pose, seeded output over all frames',()=>{
 const frames=Array.from({length:780},(_,f)=>view(base,f));
 assert.deepEqual(frames[779].layers.map(e=>e.name),['answer']);
 assert.deepEqual(frames[302].layers.map(e=>e.name),['dates']);
 for(let f=779;f>=0;f--){
   assert.deepEqual(view(base,f),frames[f]);
   const v=frames[f],x=v.feet.x,y=v.feet.y,k=v.scale;
   assert.ok(Number.isFinite(v.front.elbow.x)&&Number.isFinite(v.front.hand.y));
   for(const l of v.layers)assert.equal(overlaps({x:x-83*k,y:y-450*k,w:166*k,h:450*k},l.box),false);
 }
});
test('IK, zoom limits and pen alignment',()=>{
 assert.equal(hostScale(1),1);assert.equal(hostScale(100),.35);assert.equal(hostScale(.01),1.25);
 assert.deepEqual(arm({x:0,y:0},{x:80,y:0},50,1).hand,{x:80,y:0});
 const b={x:400,y:100,w:980,h:600};
 assert.throws(()=>safeAnchor(b,[{x:0,y:0,w:1920,h:1080}]));
 const v=view(base,438),m=v.marks[0],tip=pen(m.box,tween(base,m,438),true);
 assert.ok(Math.abs(tip.x-(v.feet.x+v.aim.x*v.dir*v.scale))<.001);
 assert.ok(Math.abs(tip.y-(v.feet.y+v.aim.y*v.scale))<.001);
});
test('three head variants share the fracture, only mime variants have eyes',()=>{
 assert.doesNotMatch(headArt(1,0,0,'seal'),/ellipse/);
 assert.equal(headArt().split('<ellipse').length,3);assert.match(headArt(1,0,0,'paper'),/M-68 5/);
});
test('EP01 holds the baton through every beat and both camera moves',()=>{
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  let prev;
  for(let f=0;f<base.totalFrames;f++){
    const v=view(base,f);
    for(const [p,q,d] of [[v.tip,v.front.hand,145],[v.tip,v.butt,168],[v.front.hand,v.front.elbow,82],[v.shoulder,v.front.elbow,82],[v.back.hand,v.back.elbow,79],[v.shoulder,v.back.elbow,79]]){
      assert.ok(Math.abs(distance(p,q)-d)<1e-5,'length at '+f);
    }
    assert.ok(distance(v.tip,v.head)>110);
    for(const p of [v.tip,v.butt,v.head,v.back.hand]){
      const x=(v.feet.x+p.x*v.scale*v.dir-v.cam.x)*v.zoom+960;
      const y=(v.feet.y+p.y*v.scale-v.cam.y)*v.zoom+540;
      assert.ok(x>24&&x<1896&&y>24&&y<1056,'clipped at '+f);
    }
    if(prev){
      if(f>63)assert.deepEqual(v.feet,prev.feet);
      else assert.ok(v.feet.x>=prev.feet.x && v.feet.x-prev.feet.x<3);
      for(const [p,q,max] of [[v.head,prev.head,5],[v.front.hand,prev.front.hand,10],[v.back.hand,prev.back.hand,14],[v.tip,prev.tip,22]]){
        assert.ok(distance(p,q)<max,'discontinuity at '+f);
      }
    }
    prev=v;
  }
});
test('Birthday staging is explicit and cannot silently replace a different episode',()=>{
  assert.throws(()=>demo(src.replace('50,7%','80,1%')),/birthday/);
  const generic=demo(src.replace('staging: birthday','').replace('50,7%','80,1%'));
  assert.equal(generic.objects.answer.source,'80,1%');
  assert.equal(view(generic,675).feet.x,480);
});
test('ProRes cache separates staging but allows a sound-only remix',async()=>{
  const {pictureKey}=await import('../pipelines/remotion/picture-key.mjs');
  const key=pictureKey(base);
  assert.notEqual(key,pictureKey({...base,meta:{...base.meta,staging:'generic'}}));
  assert.equal(key,pictureKey({...base,cues:[],meta:{...base.meta,bgm_track:''}}));
});
test('v2.2 registries: new actions, presets and tactile SFX',()=>{
  for(const k of ['ACT:pull_slide','ACT:press_play','ACT:pause_frame','ACT:pop_gif','ACT:shrug_playful','ACT:alert_react','ACT:glance_check','ACT:wave_greet','ACT:celebrate_small']){
    assert.ok(Object.hasOwn(actions,k),k);
    assert.ok(actions[k].duration_ms>0);
  }
  assert.equal(actions['ACT:press_play'].side_effect,'media.play');
  assert.equal(actions['ACT:pause_frame'].side_effect,'media.pause');
  for(const k of ['MOT:spring_smooth','MOT:micro_bounce','MOT:instant_hold','MOT:spring_overshoot','MOT:ease_in_out']){
    assert.ok(Object.hasOwn(presets,k),k);
  }
  for(const k of ['SFX:card_slide_soft','SFX:switch_click_warm','SFX:tape_pause_soft','SFX:bubble_pop_warm']){
    assert.ok(Object.hasOwn(sfx,k),k);
    assert.equal(read(fileFor(sfx[k].file)).slice(0,4),'RIFF');
  }
  const t=mini('> [OBJ:vid | state=paused | radius=16] [ACT:pull_slide -> vid]\n> [ACT:press_play -> vid.play_btn]\n> [ACT:pause_frame -> vid.play_btn]\n> [OBJ:g | pos=right_canvas(1920,0) | loop=true] [ACT:pop_gif -> g]\n> [ACT:shrug_playful]\n> [CAM:pan_to -> g]\n> [CAM:reset]',
    '| `vid` | `video` | `/episodes/00-ep00-test/media/video/rocket_launch_clip.mp4` | `play_btn` |\n| `g` | `gif` | `/episodes/00-ep00-test/media/gif/mind_blown_minimal.gif` | `center` |',
    {vid:{play_btn:[0.0261,0.834,0.0739,0.1313]},g:{}});
  const acts=t.events.filter(e=>e.kind==='ACT');
  assert.deepEqual(acts.map(e=>e.name),['pull_slide','press_play','pause_frame','pop_gif','shrug_playful']);
  assert.equal(acts[1].sideEffect,'media.play');
  assert.equal(acts[2].sideEffect,'media.pause');
  assert.equal(t.events[0].state,'paused');
  assert.equal(t.events[0].radius,16);
  for(const a of acts){
    const u=tween(t,a,Math.round((a.start+a.end)/2));
    assert.ok(Number.isFinite(u),a.name+' tween finite');
  }
});
test('Infinite Canvas, per-viewport density limit and v2.2 CAM commands',()=>{
  const t=mini(
    '> [OBJ:a | text="A" | pos=left] [OBJ:b | text="B" | pos=right]\n'+
    '> [OBJ:c | text="C" | pos=right_canvas(1920,0)]\n'+
    '> [CAM:pan_to -> c]\n'+
    '> [CAM:zoom_in -> c | zoom=2.5]\n'+
    '> [CAM:zoom_out -> ALL]\n'+
    '> [CAM:reset]');
  const objs=t.events.filter(e=>e.kind==='OBJ');
  assert.deepEqual(objs.map(e=>canvasPage(e.box).px),[0,0,1920]);
  const cams=t.events.filter(e=>e.kind==='CAM');
  assert.equal(cams[0].name,'pan_to');
  assert.ok(cams[0].root&&cams[0].root.x>1920);
  assert.equal(cams[1].zoom,2.5);
  assert.equal(cams[2].name,'zoom_out');
  assert.equal(cams[2].zoom,1);
  assert.equal(cams[3].zoom,1);
  const clamped=mini('> [OBJ:a | text="A"] [CAM:zoom_in -> a | zoom=4.2]\n> [CAM:reset]');
  assert.equal(clamped.events.find(e=>e.kind==='CAM').zoom,2.5);
  assert.throws(()=>mini('> [OBJ:a | text="A" | pos=left] [OBJ:b | text="B" | pos=right] [OBJ:c | text="C" | pos=center]'));
  assert.throws(()=>mini('> [OBJ:a | pos=right_canvas(1920,0) | text="A"] [OBJ:b | pos=right_of(a) | text="B"] [OBJ:c | pos=right_canvas(1920,0) | text="C"]'));
});
test('Structured chart sub-regions and non-physical sit_on peak_bar',()=>{
  const chart=json('public/episodes/00-ep00-test/data/visual_processing_chart.json');
  const g=chartGeometry(chart);
  for(const k of ['axis_origin','peak_bar','data_point_min']){
    assert.ok(Array.isArray(g.regions[k])&&g.regions[k].length===4,k);
  }
  assert.deepEqual(g.regions.peak_bar,g.regions[g.peakId]);
  assert.deepEqual(g.regions.data_point_min,g.regions[g.minId]);
  const t=mini(
    '> [OBJ:ch | pos=right_canvas(1920,0)] [CAM:pan_to -> ch]\n'+
    '> [ACT:sit_on -> ch.peak_bar]\n'+
    '> [ACT:point_to -> ch.data_point_min]\n'+
    '> [CAM:reset]',
    '| `ch` | `chart` | `/episodes/00-ep00-test/data/visual_processing_chart.json` | `axis_origin, peak_bar, data_point_min` |');
  const sit=t.events.find(e=>e.name==='sit_on');
  assert.ok(Math.abs(sit.root.x-(sit.box.x+sit.box.w/2))<1e-6);
  assert.ok(Math.abs(sit.root.y-sit.box.y)<1e-6);
  const sitView=view(t,sit.end);
  assert.equal(sitView.sitting,true);
  const point=t.events.find(e=>e.name==='point_to');
  assert.equal(view(t,point.end).sitting,true);
});
test('EP00_TEST compilation, determinism, Auto-Scale, Auto-Dim, media sideEffects and Z-order',()=>{
  const ep=loadEpisode('00-ep00-test');
  assert.equal(ep.totalFrames,6780);
  assert.ok(ep.lines.length>=28,'EP00_TEST micro-beat VO count >= 28 (got '+ep.lines.length+')');
  assert.ok(ep.events.length>=65,'EP00_TEST event count >= 65 (got '+ep.events.length+')');
  assert.ok(ep.events.every(e=>e.start>=0&&e.start<e.end&&e.end<=ep.totalFrames));
  assert.equal(ep.events.find(e=>e.name==='press_play')?.sideEffect,'media.play');
  assert.equal(ep.events.find(e=>e.name==='pause_frame')?.sideEffect,'media.pause');
  const frames=Array.from({length:ep.totalFrames},(_,f)=>view(ep,f));
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  for(let f=ep.totalFrames-1;f>=0;f--){
    assert.deepEqual(view(ep,f),frames[f]);
    const v=frames[f];
    assert.ok(Number.isFinite(v.front.elbow.x)&&Number.isFinite(v.front.hand.y));
    for(const [p,q,d] of [[v.tip,v.front.hand,145],[v.tip,v.butt,168],[v.front.hand,v.front.elbow,82],[v.shoulder,v.front.elbow,82],[v.back.hand,v.back.elbow,79],[v.shoulder,v.back.elbow,79]]){
      assert.ok(Math.abs(dist(p,q)-d)<1e-4,'rig length at '+f);
    }
  }
  const zoom25=ep.events.find(e=>e.kind==='CAM'&&e.name==='zoom_in'&&e.zoom===2.5);
  assert.ok(zoom25);
  assert.ok(Math.abs(hostScale(2.5)-2.5**-.65)<1e-9);
  assert.ok(Math.abs(frames[zoom25.end].scale-hostScale(2.5))<1e-6);
  const circle=ep.events.find(e=>e.name==='circle_highlight');
  assert.ok(frames[circle.end-1].marks.some(m=>m.name==='circle_highlight'));
  const gifEvt=ep.events.find(e=>e.kind==='OBJ'&&e.name==='gif_mindblown');
  const orbEvt=ep.events.find(e=>e.kind==='OBJ'&&e.name==='img_orbit_diagram');
  assert.equal(canvasPage(gifEvt.box).px,1920);
  assert.equal(canvasPage(orbEvt.box).px,1920);
  assert.equal(canvasPage(ep.events.find(e=>e.kind==='OBJ'&&e.name==='txt_escape_vel').box).px,0);
  const orbLayers=frames[orbEvt.start+5].layers;
  assert.ok(orbLayers.some(l=>l.name==='gif_mindblown')&&orbLayers.some(l=>l.name==='img_orbit_diagram'));
  const indexSrc=read('pipelines/remotion/index.tsx');
  const markZ=/zIndex:\s*(\d+)\}\}>\s*\{v\.marks\.map/.exec(indexSrc);
  const hostZ=/zIndex:\s*(\d+)\}\}><Host/.exec(indexSrc);
  assert.ok(markZ&&hostZ&&Number(markZ[1])===30&&Number(hostZ[1])===40&&Number(markZ[1])<Number(hostZ[1]),'marks Z-30 below Host Z-40');
});
test('v2.2 overhaul: uniform DataTable, living micro-idle, dynamic sceneScale, perched sit, micro-beat channels and Semantic Zoom LOD',()=>{
  const ep=loadEpisode('00-ep00-test');
  // 1. Uniform table typography + index wiring
  const dtSrc=read('pipelines/remotion/components/DataTable.tsx');
  const idxSrc=read('pipelines/remotion/index.tsx');
  assert.match(dtSrc,/computeTableFontSizes/);
  assert.match(dtSrc,/fontSize:isHeader\?headerFontSize:bodyFontSize/);
  assert.match(dtSrc,/fontVariantNumeric:'tabular-nums'/);
  assert.match(idxSrc,/<DataTable\s+rows=\{obj\.rows!\}/);
  // 2. Living breathing micro-idle (non-zero variation, zero foot slip, EP01 unaffected)
  const nod=ep.events.find(e=>e.name==='nod_proud');
  const idleSlice=Array.from({length:120},(_,i)=>view(ep,nod.end+40+i));
  const hipYs=idleSlice.map(v=>v.hip.y),angles=idleSlice.map(v=>v.angle);
  assert.ok(Math.max(...hipYs)-Math.min(...hipYs)>1.0,'living breath hip.y varies');
  assert.ok(Math.max(...angles)-Math.min(...angles)>1.0,'living micro-idle head angle varies');
  for(const v of idleSlice)assert.deepEqual(v.feet,idleSlice[0].feet,'zero foot slip during idle');
  assert.equal(sceneScale(base,100),1.19);
  // 3. Dynamic host scale (solo ~1.08, beside hero ~0.80, seated <=0.70)
  const soloScale=sceneScale(ep,200);
  const polaroid=ep.events.find(e=>e.kind==='OBJ'&&e.name==='img_polaroid_lab');
  const heroScale=sceneScale(ep,polaroid.start+40,1,false,0,0,{px:0,py:0});
  assert.ok(Math.abs(soloScale-1.08)<1e-6);
  assert.ok(Math.abs(heroScale-0.80)<1e-6);
  assert.ok(sceneScale(ep,polaroid.start+40,1,true,polaroid.start+20,0,{px:0,py:0})<=0.70);
  // 4. Zero-occlusion perched sit (compact tucked knees/shoes, hero table sits at 0.85)
  const tblEvt=ep.events.find(e=>e.kind==='OBJ'&&e.name==='tbl_cosmic_speeds');
  const tblSit=ep.events.find(e=>e.name==='sit_on'&&e.target==='tbl_cosmic_speeds.top_edge');
  for(let f=tblSit.end;f<tblSit.end+30;f++){
    const {sitting,skeleton:{hip,legs}}=view(ep,f);
    assert.ok(sitting);
    for(const [i,{knee,foot,ankle}] of legs.entries()){
      assert.equal(knee.y,hip.y-26+(i?3:-3));
      assert.ok(foot.y>=19&&foot.y<=25);
      assert.equal(ankle.y,foot.y-8);
    }
  }
  assert.ok(Math.abs(tblSit.root.x-(tblEvt.box.x+tblEvt.box.w*0.85))<1e-6);
  // 5. Per-channel micro-beat sync (anchored CAM & ACT do not block each other)
  const mb=compile(`---
episode_id: mb
title: Nhịp
target_duration_sec: 12
voiceover_file: /episodes/01-ep01-short/vo.wav
---
## SCENE ONE
**VO:** "Một hai ba bốn"
> {@Một} [OBJ:a | text="A"] [ACT:wave_greet]
> {@hai} [CAM:zoom_in -> a | zoom=1.5]
> {@ba} [ACT:alert_react]
> {@bốn} [CAM:reset]`,{word_segments:[{word:'Một',start:.2,end:.4},{word:'hai',start:.45,end:.65},{word:'ba',start:.7,end:.9},{word:'bốn.',start:.95,end:1.2}]});
  assert.equal(mb.events.filter(e=>e.kind==='ACT').length,2);
  assert.equal(mb.events.filter(e=>e.kind==='CAM').length,2);
  assert.ok(view(mb,mb.events.find(e=>e.name==='alert_react').start+8).alert>.05);
  // 6. Semantic Vector Zoom LOD wiring
  const lodSrc=read('pipelines/remotion/components/SemanticZoomOverlay.tsx');
  const mediaSrc=read('pipelines/remotion/components/MediaPlate.tsx');
  assert.match(lodSrc,/vectorEffect="non-scaling-stroke"/);
  assert.match(lodSrc,/sim_blackhole_light/);
  assert.match(lodSrc,/vid_rocket_launch/);
  assert.match(mediaSrc,/SemanticZoomOverlay/);
  assert.match(idxSrc,/zoom=\{v\.zoom\}/);
});
test('QA glyph check passes all 3 episodes and rejects unsupported glyphs with line/column report',async()=>{
  const {execFileSync,spawnSync}=await import('node:child_process');
  for(const id of ['00-ep00-test','01-ep01-short','02-ep01-long']){
    const rep=JSON.parse(execFileSync('python3',['core/qa/check-glyphs.py','--episode',id,'--json'],{encoding:'utf8'}));
    assert.equal(rep.status,'PASS',id);
    assert.equal(rep.missing_count,0);
    assert.ok(rep.checked_chars>500);
  }
  const neg=spawnSync('python3',['core/qa/check-glyphs.py','--text','Xin chào 🚀 漢字','--json'],{encoding:'utf8'});
  assert.equal(neg.status,1);
  const bad=JSON.parse(neg.stdout);
  assert.equal(bad.status,'FAIL');
  assert.equal(bad.missing_count,3);
  assert.equal(bad.missing[0].codepoint,'U+1F680');
  assert.equal(bad.missing[0].line,1);
});
test('QA frame-edge check passes clean 24px margin and flags ink clipping into the margin',async()=>{
  const {execFileSync,spawnSync}=await import('node:child_process');
  const {mkdtempSync,rmSync}=await import('node:fs');
  const {join}=await import('node:path');
  const {tmpdir}=await import('node:os');
  const tmp=mkdtempSync(join(tmpdir(),'edge-qa-'));
  try{
    const clean=join(tmp,'clean.png'),clipped=join(tmp,'clipped.png');
    execFileSync('ffmpeg',['-v','error','-y','-f','lavfi','-i','color=color=0xf8f9fa:s=320x180:d=1',
      '-vf','drawbox=x=60:y=50:w=200:h=80:color=0x213242:t=fill','-frames:v','1',clean]);
    execFileSync('ffmpeg',['-v','error','-y','-f','lavfi','-i','color=color=0xf8f9fa:s=320x180:d=1',
      '-vf','drawbox=x=4:y=50:w=16:h=80:color=0x213242:t=fill','-frames:v','1',clipped]);
    const ok=JSON.parse(execFileSync('python3',['core/qa/check-frame-edges.py','--input',clean,'--json'],{encoding:'utf8'}));
    assert.equal(ok.status,'PASS');
    const bad=spawnSync('python3',['core/qa/check-frame-edges.py','--input',clipped,'--json'],{encoding:'utf8'});
    assert.equal(bad.status,1);
    const badRep=JSON.parse(bad.stdout);
    assert.equal(badRep.status,'FAIL');
    assert.equal(badRep.frames[0].violations[0].edge,'left');
  }finally{rmSync(tmp,{recursive:true,force:true});}
});
test('script-audit classifies 00-ep00-test transitions and intentional zooms separately from held errors',async()=>{
  const {inspect}=await import('../scripts/script-audit.mjs');
  const rep=inspect(loadEpisode('00-ep00-test'));
  assert.equal(rep.warnings.filter(w=>w.severity==='ERROR').length,0);
  assert.ok(rep.warnings.some(w=>w.severity==='INFO'&&w.reason==='intentional_close_zoom'));
  assert.ok(rep.warnings.some(w=>w.severity==='INFO'&&w.reason==='camera_transition'));
  assert.ok(rep.warnings.some(w=>w.severity==='WARN'&&w.reason==='tight_host_margin'));
});
