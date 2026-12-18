import {headArt} from '../fallow/head.ts';
import {walk} from '../fallow/locomotion.ts';
import {I,T,R,W,path,line,dot,mix,clamp,smooth,group} from './art.mjs';
export {walk};
// Angles are local to the acting direction. Reprojection happens only at the grip.
const rad=Math.PI/180;
const offset=([x,y],a,l)=>[x+l*Math.cos(a*rad),y+l*Math.sin(a*rad)];
const point=([x,y])=>x+' '+y;
const shortest=(from,to)=>from+((to-from+540)%360-180);
export function solveArm(shoulder,angles,target,amount,side=1){
  let [a,b]=angles;
  if(target&&amount>0){
    const dx=target[0]-shoulder[0],dy=target[1]-shoulder[1];
    const d=clamp(Math.hypot(dx,dy),.01,163.98);
    const axis=Math.atan2(dy,dx)/rad;
    const split=side*Math.acos(d/164)/rad;
    // Interpolate angles, never limb lengths, on the approach to a prop.
    a=mix(a,shortest(a,axis+split),amount);
    b=mix(b,shortest(b,axis-split),amount);
  }
  const elbow=offset(shoulder,a,82),hand=offset(elbow,b,82);
  return {elbow,hand};
}
export function pose(t,o){
  const {x,y,s=1,dir=1,stride,slope=0}=o;
  const sit=clamp(o.sit??0),crouch=clamp(o.crouch??0);
  const world=([px,py])=>[x+px*s*dir,y+py*s];
  const local=([px,py])=>[(px-x)*dir/s,(py-y)/s];
  const walking=(stride?.power??0)*(1-sit);
  const swing=-(stride?.swing??0)*(1-sit);
  const lean=(o.lean??0)+(stride?.direction??0)*dir*walking*4;
  const hip=[0,-155+60*sit+42*crouch-(stride?.lift??0)*.17*(1-sit)];
  const shoulder=offset(hip, -88+lean,134);
  const head=offset(shoulder,-86+lean*.55,83);
  const upper=o.arm??[95-32*swing-30*sit,52-31*swing-73*sit];
  const far=o.farArm??[121+28*swing-11*sit,88+31*swing-95*sit];
  const front=solveArm(shoulder,upper,o.hand&&local(o.hand),clamp(o.reach??1));
  const back=solveArm(shoulder,far,o.back&&local(o.back),clamp(o.backReach??1),o.back&&local(o.back)[0]<shoulder[0]?-1:1);
  const legs=[0,1].map(i=>{
    const f=stride?.feet[dir===1?i:1-i];
    const dx=f?(f.x-x)*dir/s:(i?40:-40);
    const pendulum=(o.dangle??0)*Math.sin(t*3.45+i*1.1)*sit*16;
    // Place the forward shoe first. Transfer weight to the seat, then tuck the other foot in.
    const fold=i?smooth(0,.57,sit):smooth(.38,1,sit);
    const fx=mix(dx,i?108:76,fold)+pendulum;
    const fy=mix(dx*dir*slope-(f?.lift??0),-(i?1:3),fold)-pendulum**2/155-13*Math.sin(fold*Math.PI);
    const ankle=[fx,fy-13];
    const bend=10+crouch*25+(f?.lift??0)*.8+Math.max(0,Math.abs(slope)*dx)*.25;
    const knee=[mix(dx*.5+bend,i?95:67,sit),mix((hip[1]+ankle[1])/2,-90+(i?5:-4),sit)];
    return {knee,ankle,foot:[fx,fy],angle:(f?.angle??0)*dir+(1-sit)*Math.atan(slope*dir)/rad+pendulum*.32};
  });
  const blink=o.blink??Math.min(...(o.blinks??[1.31,4.66]).map(time=>1-.93*(1-smooth(.009,.093,Math.abs(t-time)))));
  return {hip,shoulder,head,front,back,legs,blink,walking,swing,world};
}
export function actor(t,o){
  const {x,y,s=1,dir=1,tilt=0,look=0,smile=0,audience=0,surprise=0}=o;
  const {hip,shoulder,head,front,back,legs,blink,walking,swing,world}=pose(t,o);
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
  const face=group(...head,'<g data-part="head">'+headArt(blink,look,0,'mime',audience,surprise,smile)+'</g>',1,tilt);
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
