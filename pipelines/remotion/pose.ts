import {walk as travel} from '../../core/fallow/locomotion.ts';
import {acting} from './performance.ts';
import {arm,limb,rad,angleOf,footContacts,scriptedLegs,heldProp,dimensions,local,type Skeleton} from '../../core/fallow/skeleton.ts';
import {blinkAt,expression,gazeToward,gazeLevel} from '../../core/fallow/expression.ts';
import {canvasPage,center,hostScale,type Box,type Point} from './layout.ts';
import {clamp,smoothstep as smooth,progressBetween as progress,easeInOutCubic,mix} from '../../core/fallow/motion.ts';
import type {Timeline,Event} from './types.ts';
export {mix};
const between=(a:Point,b:Point,p:number)=>({x:mix(a.x,b.x,p),y:mix(a.y,b.y,p)});
const cubic=(a:number,b:number,p:number)=>3*(1-p)**2*p*a+3*(1-p)*p*p*b+p**3;
export function tween(t:Timeline,e:Event,f:number){
  const u=progress(f,e.start,e.end-1),p=e.motion?t.presets[e.motion]:null;
  if(!p||!u||u===1)return u;
  if(p.type==='spring'){
    const {mass:m,stiffness:k,damping:c}=p.config;
    const time=u*(e.end-e.start)/t.fps,decay=c/(2*m),w=Math.sqrt(Math.max(1e-6,k/m-decay*decay));
    return 1-Math.exp(-decay*time)*(Math.cos(w*time)+decay/w*Math.sin(w*time))*(1-progress(u,.72,1));
  }
  const [x,y,x2,y2]=p.bezier;
  let l=0,r=1;
  for(let i=0;i<16;i++){const m=(l+r)/2;if(cubic(x,x2,m)<u)l=m;else r=m}
  return cubic(y,y2,(l+r)/2);
}
export function pen(b:Box,u:number,circle:boolean){
  if(!circle)return {x:b.x+u*b.w,y:b.y+b.h+8+4*Math.sin(u*Math.PI*2)};
  const a=Math.PI+2*Math.PI*u;
  return {x:b.x+b.w/2+(b.w*.51+12)*Math.cos(a),y:b.y+b.h/2+(b.h*.51+10)*Math.sin(a)};
}
export function sceneScale(t:Timeline,f:number,zoom=1,sitting=false,sitStart=0,standStart=0,page?:{px:number;py:number}){
  if(t.meta.staging==='birthday')return 1.19;
  if(t.height>t.width){
    let vBase=0.85;
    if(sitting)vBase=mix(vBase,Math.min(0.70,hostScale(zoom)),smooth(sitStart,sitStart+18,f));
    return zoom>1.001?Math.min(vBase,hostScale(zoom)):vBase;
  }
  const past=t.events.filter(e=>e.start<=f);
  const cleared=past.findLast(e=>e.kind==='ACT'&&e.name==='sweep_clear'&&f>=e.end)?.end??0;
  const activeSweep=past.findLast(e=>e.kind==='ACT'&&e.name==='sweep_clear'&&f<e.end);
  const objs=past.filter(e=>e.kind==='OBJ'&&e.start>=cleared&&(!page||(canvasPage(e.box!).px===page.px&&canvasPage(e.box!).py===page.py)));
  const heroObj=objs.find(e=>(e.box?.w??0)>=1080);
  let base=1.08;
  if(heroObj){
    const intro=t.events.find(a=>a.kind==='ACT'&&a.target?.split('.')[0]===heroObj.name&&(a.line===heroObj.line||(a.start>=heroObj.start&&a.start<=heroObj.start+120)));
    const s0=intro?intro.start-14:heroObj.start;
    base=mix(1.08,0.80,smooth(s0,s0+18,f));
  }
  if(activeSweep&&objs.some(e=>(e.box?.w??0)>=1080)){
    base=mix(base,1.08,smooth(activeSweep.start,activeSweep.start+18,f));
  }
  if(sitting){
    base=mix(base,Math.min(0.70,hostScale(zoom)),smooth(sitStart,sitStart+18,f));
  }else if(standStart>0&&f>=standStart&&f<=standStart+18){
    base=mix(Math.min(0.70,hostScale(zoom)),base,smooth(standStart,standStart+18,f));
  }
  return zoom>1.001?Math.min(base,hostScale(zoom)):base;
}
export function view(t:Timeline,f:number){
  const past=t.events.filter(e=>e.start<=f);
  const acts=past.filter(e=>e.kind==='ACT');
  const sweep=acts.findLast(e=>e.name==='sweep_clear');
  const cleared=acts.findLast(e=>e.name==='sweep_clear'&&f>=e.end)?.end??0;
  const visible=past.filter(e=>e.start>=cleared);
  const layers=visible.filter(e=>e.kind==='OBJ'),marks=visible.filter(e=>e.name.endsWith('_highlight')&&e.kind==='ACT');

  const isVertical=t.height>t.width;
  const aspect=isVertical?'9:16':'16:9';
  const halfW=(t.width||1920)/2,halfH=(t.height||1080)/2;
  const defaultFeet=isVertical?{x:320,y:1460}:{x:335,y:776};

  let zoom=1,cam={x:halfW,y:halfH};
  for(const e of past.filter(e=>e.kind==='CAM'||(e.kind==='ACT'&&e.name==='sweep_clear'&&e.from&&e.root&&e.from.x!==e.root.x))){
    const u=tween(t,e,f);
    if(e.kind==='CAM'){
      zoom=mix(zoom,e.zoom!,u);
      cam=between(cam,e.box?center(e.box):{x:halfW,y:halfH},u);
    }else{
      const p=canvasPage({x:e.root!.x,y:e.root!.y-100,w:1,h:1},aspect);
      cam=between(cam,{x:p.px+halfW,y:p.py+halfH},u);
    }
  }
  const pilot=t.meta.staging==='birthday';
  const all=t.events.filter(e=>e.kind==='ACT');
  const p=acting(t,f,all);
  if(pilot){
    const push=t.events.find(e=>e.name==='zoom_in')!,reset=t.events.find(e=>e.name==='reset')!;
    zoom=1+.065*smooth(push.start-16,push.end,f)*(1-smooth(reset.start,reset.end+12,f));
    cam={x:960,y:540};
  }
  const rootAct=past.findLast(a=>(a.kind==='ACT'&&(a.name==='sit_on'||a.name==='walk_to'||(a.parent&&(a.from?.x!==a.root?.x||a.from?.y!==a.root?.y))||(a.name==='sweep_clear'&&a.from&&a.root)))||(a.kind==='CAM'&&a.from&&a.root&&(a.from.x!==a.root.x||a.from.y!==a.root.y)));
  const base=rootAct?between(rootAct.from!,rootAct.root!,easeInOutCubic(progress(f,rootAct.start,rootAct.end-1))):{...defaultFeet};
  const sitting=!!rootAct&&rootAct.name==='sit_on'&&layers.some(e=>e.name===rootAct.target?.split('.')[0]);
  const prevSit=past.findLast(a=>a.kind==='ACT'&&a.name==='sit_on');
  const standStart=!sitting&&prevSit&&rootAct&&rootAct!==prevSit?rootAct.start:0;
  const activePage=canvasPage(layers.at(-1)?.box??{x:base.x,y:base.y-100,w:1,h:1},aspect);
  const scale=sceneScale(t,f,zoom,sitting,rootAct?.start??0,standStart,activePage);
  // A high approach clears the left tick labels before crossing into the plot.
  const overChart=sitting&&t.meta.staging==='chart_leap'&&rootAct?.parent&&
    t.objects[rootAct.target!.split('.')[0]]?.type==='chart';
  if(overChart){
    const u=progress(f,rootAct.start,rootAct.end-1);
    const crest=rootAct.parent!.y+rootAct.parent!.h*.205;
    base.x=mix(rootAct.from!.x,rootAct.root!.x,smooth(.22,.91,u));
    base.y=mix(rootAct.from!.y,crest,smooth(0,.48,u))+
      (rootAct.root!.y-crest)*smooth(.71,1,u);
  }
  const jump=sitting&&!overChart?Math.sin(progress(f,rootAct!.start,rootAct!.end)*Math.PI)*70:0;
  const step=pilot?travel(f,0,63,148,270,scale,49):
    rootAct?.name==='walk_to'?travel(f,rootAct.start,rootAct.end-1,rootAct.from!.x,rootAct.root!.x,scale,49):undefined;
  const feet={x:step?.x??base.x,y:pilot?834:base.y-jump};
  if(!pilot&&!isVertical){
    const topMargin=sitting?289*scale+28:458*scale;
    const botMargin=sitting?40*scale+28:35*scale;
    const minCy=sitting?feet.y+botMargin-540/zoom:feet.y-460/zoom+35*scale;
    const maxCy=sitting?feet.y-topMargin+540/zoom:feet.y-458*scale+508/zoom;
    cam.x=clamp(cam.x,feet.x-(960/zoom-134*scale),feet.x+(960/zoom-134*scale));
    cam.y=clamp(cam.y,Math.min(minCy,maxCy),Math.max(minCy,maxCy));
    if(zoom>1.001){
      const pxMin=activePage.px+960/zoom,pxMax=activePage.px+1920-960/zoom;
      const pyMin=activePage.py+540/zoom,pyMax=activePage.py+1080-540/zoom;
      if(pxMin<=pxMax)cam.x=clamp(cam.x,Math.min(pxMin,feet.x+(960/zoom-134*scale)),Math.max(pxMax,feet.x-(960/zoom-134*scale)));
      if(pyMin<=pyMax)cam.y=clamp(cam.y,pyMin,pyMax);
    }
  }else if(isVertical&&zoom>1.001){
    const pxMin=activePage.px+halfW/zoom,pxMax=activePage.px+t.width-halfW/zoom;
    const pyMin=activePage.py+halfH/zoom,pyMax=activePage.py+t.height-halfH/zoom;
    if(pxMin<=pxMax)cam.x=clamp(cam.x,pxMin,pxMax);
    if(pyMin<=pyMax)cam.y=clamp(cam.y,pyMin,pyMax);
  }
  const {think,proud,nod,focus}=p;
  const lastParent=acts.findLast(e=>e.parent)?.parent;
  const dir=pilot?1:isVertical?((focus?.box?center(focus.box).x:lastParent?center(lastParent).x:halfW)<feet.x?-1:1):((sitting&&focus?.box?center(focus.box).x:sitting&&lastParent?center(lastParent).x:lastParent?.x??960)<feet.x?-1:1);
  const walk=(step?.stride.swing??0)*dir*(pilot?.24:1);
  const origin={...feet,dir,scale};
  const contacts=footContacts(step?.stride,origin);
  // Living Micro-Idle for interactive episodes (100% deterministic, zero foot slip, untouched for EP01).
  const activeAct=all.find(a=>f>=a.start-8&&f<=a.end+8);
  const prevAct=acts.findLast(a=>a.end<=f);
  const idleMix=pilot?0:(activeAct?0.15:prevAct?smooth(prevAct.end,prevAct.end+30,f):1);
  const breath=(Math.sin(f*.042)*.7+Math.sin(f*.089+1.1)*.3)*idleMix;
  const headBreath=Math.sin(f*.031+.5)*3.2*idleMix;
  const phase=(f%210)/210;
  const glancePulse=pilot?0:(idleMix>.3?idleMix*smooth(.55,.65,phase)*(1-smooth(.80,.90,phase)):0);
  const audience=clamp(p.attention+glancePulse*.65,0,1);

  const hip={x:p.weight,y:sitting?0:-157+p.bend+2.5*breath+7*nod-5*p.startle-(step?.stride.lift??0)*.14};
  const angle=(4+(p.lean+breath*1.5)*.36+walk*3)*rad;
  const shoulder={x:hip.x+dimensions.torso*Math.sin(angle),y:hip.y-dimensions.torso*Math.cos(angle)};
  const head={x:shoulder.x+7+p.lean*.20-16*p.startle,y:shoulder.y-84+1.5*breath+6*nod-6*p.startle};
  const blink=blinkAt(f/t.fps);
  // Eyeline leads the movement. Blend to the next target instead of flipping at ACT boundaries.
  let gaze={x:1050,y:475};
  for(const a of all)if(a.box&&f>=a.start-26)gaze=gazeToward(gaze,center(a.box),f,a.start-26,a.start-12);
  const lastActEnd=acts.at(-1)?.end??0;
  const activeObj=layers.at(-1);
  if(!pilot&&activeObj?.box&&f-lastActEnd>30){
    gaze=gazeToward(gaze,center(activeObj.box),f,lastActEnd+30,lastActEnd+55);
  }
  const look=clamp(gazeLevel(gaze.y,feet.y,head.y*scale,think,p.startle,audience)+p.gazeBias,-1,1);
  let aim={x:0,y:0},reach=0;
  let upper=p.upper+walk*18+breath*1.5,lower=p.lower+walk*22-breath*1.2;
  if(focus?.box){
    const {start:s,end:z,box:b}=focus,mark=focus.name.endsWith('_highlight');
    const point=mark?pen(b,tween(t,focus,f),focus.name==='circle_highlight'):center(b);
    aim=local(point,origin);
    reach=mark?smooth(s-20,s,f)*(1-smooth(z-1,z+25,f)):smooth(s-9,s+13,f)*(1-smooth(z-3,z+22,f));
    const arc=clamp(Math.atan2(aim.y-shoulder.y,aim.x-shoulder.x)/rad,-38,48);
    upper+=arc*.6*reach;lower+=arc*reach;
  }
  const front=limb(shoulder,upper,lower,dimensions.upper);
  // Interpolate joint angles into the hip contact, keeping both segments rigid.
  const palm=arm(shoulder,{x:hip.x-16,y:hip.y-23},dimensions.free,1);
  const back=limb(shoulder,mix(p.free-walk*22+2*breath,angleOf(shoulder,palm.elbow),p.onHip),
    mix(p.wrist-walk*19-2*breath,angleOf(palm.elbow,palm.hand),p.onHip),dimensions.free);
  const a=clamp(Math.atan2(aim.y-front.hand.y,aim.x-front.hand.x)/rad,-73,73);
  const pointerAngle=mix(p.stick+3*Math.sin(f*.037)*idleMix,a,reach);
  const {tip,butt}=heldProp(front.hand,pointerAngle*rad,dimensions.baton,23);
  const skeleton:Skeleton={hip,shoulder,head,front,back,legs:scriptedLegs(f,hip,sitting,contacts)};
  const face=expression({blink,look,think,audience,surprise:p.startle,smile:p.smile?clamp(proud*audience+p.smile,0,1):proud*audience});
  return {skeleton,face,zoom,cam,scale,feet,dir,hip,shoulder,head,walk,contacts,nod,think,blink,proud,sitting,
    look,aim,reach,front,back,layers,marks,tip,butt,pointerAngle,angle:p.tilt+look*5+headBreath,
    audience,surprise:p.startle,alert:p.alert,celebrate:p.celebrate,sway:p.lean*.28+10*walk+3*breath,
    clear:sweep&&f<sweep.end?tween(t,sweep,f):0};
}
