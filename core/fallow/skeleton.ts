import {clamp,smoothstep as smooth,mix} from './motion.ts';
import type {Stride} from './locomotion.ts';

export type Point={x:number;y:number};
export type Arm={elbow:Point;hand:Point};
export type Leg={knee:Point;ankle:Point;foot:Point;angle:number};
export type Skeleton={hip:Point;shoulder:Point;head:Point;front:Arm;back:Arm;legs:Leg[]};
export type Placement={x:number;y:number;scale:number;dir:number};
export const rad=Math.PI/180;
export const dimensions={upper:82,free:79,torso:134,baton:145,heel:13} as const;
export const world=(p:Point,o:Placement)=>({x:o.x+p.x*o.scale*o.dir,y:o.y+p.y*o.scale});
export const local=(p:Point,o:Placement)=>({x:(p.x-o.x)*o.dir/o.scale,y:(p.y-o.y)/o.scale});
export function end(p:Point,a:number,r:number){
  return {x:p.x+Math.cos(a*rad)*r,y:p.y+Math.sin(a*rad)*r};
}
export function limb(p:Point,upper:number,lower:number,length:number):Arm{
  const elbow=end(p,upper,length);
  return {elbow,hand:end(elbow,lower,length)};
}
export const angleOf=(a:Point,b:Point)=>Math.atan2(b.y-a.y,b.x-a.x)/rad;
export function shortest(from:number,to:number){
  const delta=(to-from+540)%360;
  return from+((delta<0?delta+360:delta)-180);
}

// Rotate both bones towards a target without stretching the arm during the blend.
export function reachArm(shoulder:Point,angles:readonly [number,number],target:Point|undefined,
                         amount:number,side=1,length:number=dimensions.upper):Arm{
  let [a,b]=angles;
  if(target&&amount>0){
    const d=clamp(Math.hypot(target.x-shoulder.x,target.y-shoulder.y),.01,2*length-.02);
    const axis=angleOf(shoulder,target),split=side*Math.acos(d/(2*length))/rad;
    const u=clamp(amount,0,1);
    a=mix(a,shortest(a,axis+split),u);
    b=mix(b,shortest(b,axis-split),u);
  }
  return limb(shoulder,a,b,length);
}

// Closed-form contact used when a hand rests on the hip.
export function arm(a:Point,t:Point,length:number,side:number):Arm{
  const dx=t.x-a.x,dy=t.y-a.y,d=Math.hypot(dx,dy);
  if(!d)return {hand:{...a},elbow:{x:a.x,y:a.y+side*length}};
  const f=Math.min(d,2*length-.001),h=Math.sqrt(length*length-f*f/4);
  return {hand:{x:a.x+dx*f/d,y:a.y+dy*f/d},elbow:{x:a.x+dx*f/(2*d)-side*dy*h/d,y:a.y+dy*f/(2*d)+side*dx*h/d}};
}

// Grip is always the solved hand, never the requested IK target. Angle in radians.
export function heldProp(hand:Point,angle:number,length:number,tail=0,scale=1,dir=1){
  const dx=scale*Math.cos(angle)*dir,dy=scale*Math.sin(angle);
  return {grip:hand,tip:{x:hand.x+length*dx,y:hand.y+length*dy},
    butt:{x:hand.x-tail*dx,y:hand.y-tail*dy}};
}

export function footContacts(stride:Stride|undefined,o:Placement){
  if(!stride)return undefined;
  const contacts=stride.feet.map(p=>({x:(p.x-o.x)*o.dir/o.scale,y:-p.lift,angle:p.angle*o.dir}));
  if(o.dir===-1)contacts.reverse();
  return contacts;
}

// The scripted perch keeps both shoes compact above labels. SVG seats fold progressively.
export function scriptedLegs(frame:number,hip:Point,sitting:boolean,contacts?:Point[]):Leg[]{
  return [-1,1].map((k,i)=>{
    const x=sitting?44+k*16:contacts?.[i].x??k*49;
    const y=sitting?22+Math.sin(frame/16+k*1.5)*3:contacts?.[i].y??0;
    const knee={x:sitting?hip.x+48+k*14:(hip.x+x)/2+9+Math.max(0,hip.y+157)*.85+Math.max(0,-y)*.85,
      y:sitting?hip.y-26+k*3:hip.y+77};
    return {knee,ankle:{x,y:sitting?y-8:y-dimensions.heel},foot:{x,y},angle:0};
  });
}

export function stageLegs(t:number,hip:Point,o:Placement,stride:Stride|undefined,sit:number,
                          crouch:number,slope:number,dangle:number):Leg[]{
  const contacts=footContacts(stride,o);
  return [0,1].map(i=>{
    const foot=contacts?.[i],dx=foot?.x??(i?40:-40);
    const pendulum=dangle*Math.sin(t*3.45+i*1.1)*sit*16;
    const fold=i?smooth(0,.57,sit):smooth(.38,1,sit);
    const fx=mix(dx,i?108:76,fold)+pendulum;
    const fy=mix(dx*o.dir*slope+(foot?.y??0),-(i?1:3),fold)-pendulum**2/155-13*Math.sin(fold*Math.PI);
    const ankle={x:fx,y:fy-dimensions.heel};
    const bend=10+crouch*25-(foot?.y??0)*.8+Math.max(0,Math.abs(slope)*dx)*.25;
    const knee={x:mix(dx*.5+bend,i?95:67,sit),y:mix((hip.y+ankle.y)/2,-90+(i?5:-4),sit)};
    return {knee,ankle,foot:{x:fx,y:fy},angle:(foot?.angle??0)+(1-sit)*Math.atan(slope*o.dir)/rad+pendulum*.32};
  });
}
