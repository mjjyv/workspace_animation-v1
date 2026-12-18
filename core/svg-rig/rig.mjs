import {faceArt} from '../fallow/head.ts';
import {walk} from '../fallow/locomotion.ts';
import {I,T,R,W,path,line,dot,clamp,group} from './art.mjs';
export {walk};
import {blinkAt,expression} from '../fallow/expression.ts';
import {end,reachArm,stageLegs,local,world,dimensions} from '../fallow/skeleton.ts';

// Keep legacy SVG coordinates at this boundary. The engine uses named local points.
const xy=([x,y])=>({x,y});
const tuple=({x,y})=>[x,y];
const point=([x,y])=>x+' '+y;
const armTuple=a=>({elbow:tuple(a.elbow),hand:tuple(a.hand)});
export function solveArm(shoulder,angles,target,amount,side=1){
  return armTuple(reachArm(xy(shoulder),angles,target&&xy(target),amount,side));
}
export function pose(t,o){
  const {x,y,s=1,dir=1,stride,slope=0}=o;
  const origin={x,y,scale:s,dir};
  const sit=clamp(o.sit??0),crouch=clamp(o.crouch??0);
  const walking=(stride?.power??0)*(1-sit);
  const swing=-(stride?.swing??0)*(1-sit);
  const lean=(o.lean??0)+(stride?.direction??0)*dir*walking*4;
  const hip={x:0,y:-155+60*sit+42*crouch-(stride?.lift??0)*.17*(1-sit)};
  const shoulder=end(hip,-88+lean,dimensions.torso);
  const head=end(shoulder,-86+lean*.55,83);
  const upper=o.arm??[95-32*swing-30*sit,52-31*swing-73*sit];
  const far=o.farArm??[121+28*swing-11*sit,88+31*swing-95*sit];
  const target=o.hand&&local(xy(o.hand),origin),other=o.back&&local(xy(o.back),origin);
  const front=reachArm(shoulder,upper,target,o.reach??1);
  const back=reachArm(shoulder,far,other,o.backReach??1,other&&other.x<shoulder.x?-1:1);
  const legs=stageLegs(t,hip,origin,stride,sit,crouch,slope,o.dangle??0);
  const blink=o.blink??blinkAt(t,o.blinks??[1.31,4.66]);
  const face=expression({blink,look:o.look??0,audience:o.audience??0,surprise:o.surprise??0,smile:o.smile??0});
  return {skeleton:{hip,shoulder,head,front,back,legs},face,hip:tuple(hip),shoulder:tuple(shoulder),head:tuple(head),
    front:armTuple(front),back:armTuple(back),legs:legs.map(l=>({knee:tuple(l.knee),ankle:tuple(l.ankle),foot:tuple(l.foot),angle:l.angle})),
    blink,walking,swing,world:p=>tuple(world(xy(p),origin))};
}
export function actor(t,o){
  const {x,y,s=1,dir=1,tilt=0}=o;
  const {hip,shoulder,head,front,back,legs,face:eyes,walking,swing,world}=pose(t,o);
  const hand=world(front.hand),second=world(back.hand);
  const palm=p=>dot(...p,11.5,W,I,5.5);
  const arm=a=>path('M'+point(shoulder)+'L'+point(a.elbow)+'L'+point(a.hand),'none',I,15)+palm(a.hand);
  const lower=legs.map(({knee,ankle,foot,angle})=>
    path('M'+point(hip)+'L'+point(knee)+'L'+point(ankle),'none',I,18)+
    group(...foot,path('M-13 -2Q-14 -24 1 -23L29 -14Q39 -10 37 -2Z',R,I,5),1,angle)
  ).join('');
  const body=path('M'+point(hip)+'Q'+((hip[0]+shoulder[0])/2-4)+' '+(hip[1]-66)+' '+point(shoulder)+'L'+point(head),'none',I,22);
  const tail=group(...shoulder,path('M-5 -7 Q-42 10 -98 0L-87 21L-97 35Q-42 44 4 12Z',T,I,5),1,walking*9+swing*5);
  const collar=group(...shoulder,path('M-21 -9Q2 -4 22 -9L21 10Q0 18 -21 10Z',T,I,5));
  const face=group(...head,'<g data-part="head">'+faceArt(eyes)+'</g>',1,tilt);
  const wrap=art=>`<g transform="translate(${x} ${y}) scale(${s*dir} ${s})">${art}</g>`;
  const points=[world(head),world(hip),hand,second,...legs.map(p=>world(p.foot)),world(front.elbow),world(back.elbow)];
  const svg=`<g data-pose="${points.flat().map(v=>v.toFixed(3)).join(' ')}">`+wrap(lower+arm(back)+body+tail+face+arm(front)+collar)+'</g>';
  return {svg,hand,back:second,grip:wrap(palm(front.hand)),backGrip:wrap(palm(back.hand)),head:world(head),
      hip:world(hip),shoulder:world(shoulder),feet:legs.map(p=>world(p.foot))};
}

// A narrow paper edge separates the host from moving rails and dark scenery.
export function keyline(svg){
  return svg.replace(/ data-(pose|part)="[^"]+"/g,'')
    .replace(/#[0-9a-f]{6}/gi,'#f8f9fa')
    .replace(/stroke-width="([\d.]+)"/g,(_,w)=>'stroke-width="'+(+w+9)+'"');
}
