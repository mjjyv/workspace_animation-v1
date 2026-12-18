import {salute,wonder as wonderAt} from '../../core/fallow/actions.ts';
import {heldProp} from '../../core/fallow/skeleton.ts';
import {I,T,R,W,L,B,G,D,rep,group,path,line,rect,el,dot,txt,dash,ground,star,cloud,mix,smooth,fade,book} from "../../core/svg-rig/art.mjs";
import {actor,walk,keyline} from "../../core/svg-rig/rig.mjs";
// Four continuous six-second shots. Every moving prop is tied to scene time or a hand anchor.
const alpha=fade;
const tau=Math.PI*2;
const pulses=(x,y,t)=>rep(2,i=>{
  const phase=(t*.55+i/2)%1;
  const w=(i?1:-1)*6;
  return alpha(.65*Math.sin(Math.PI*phase),path(`M${x+12*i} ${y-46*phase} q${w} -10 0 -17t0 -17`,'none',D,3.5));
});
function idea(x,y,u){
  const size=.78*(u+.17*Math.sin(Math.PI*u));
  return group(x,y,
    path('M-12 22Q-13 14 -23 5A31 31 0 1 1 23 5Q13 14 12 22Z','#fbe4d9',I,4)+
    path('M-7 21L-12 -3L0 3L12 -3L7 21','none',R,4)+
    rect(-13,23,26,10,3,T,I,4)+line(-6,40,6,40,I,5)+
    rep(7,i=>group(0,-12,line(0,-43,0,-58,R,5),1,-114+38*i)),size);
}
function stationClock(x,y,t){
  return group(x,y,dot(0,4,62,L,'none')+dot(0,0,60,W,I,5)+
    rep(12,i=>group(0,0,line(0,-51,0,-42,I,3),1,i*30))+
    path('M-24 -19L0 0L24 -23','none',I,6)+
    group(0,0,line(0,9,0,-38,R,3),1,91+6*t)+dot(0,0,5,R));
}
function trainCar(dx){
  const wheel=x=>group(x,219,dot(0,0,30,I)+dot(0,0,17,W)+line(-10,0,10,0,T,5)+dot(0,0,4,I),1,dx*180/(30*Math.PI));
  return group(dx,254,rect(0,0,715,213,42,W)+
    path('M0 152H712V182Q710 212 675 212H43Q0 211 0 172Z',T)+
    rect(32,28,108,168,17,L)+rect(54,50,63,68,9,T)+
    rep(4,i=>group(173+i*110,37,rect(0,0,84,76,13,L)+line(20,35,39,16,W,7)+line(32,47,51,28,W,4)))+
    path('M602 0H703Q742 0 772 48L847 149Q872 199 807 210L604 212Z',W)+
    path('M674 38H757L817 118H675Z',T)+line(619,157,820,157,R,13)+
    wheel(65)+wheel(524)+wheel(737));
}

function desk(t,entry=0){
  // The character arrives, settles into the cushion, catches an idea, then writes.
  const step=walk(t,.08,1.78,116+entry,335,.95);
  const seat=smooth(1.78,2.32,t);
  const ideaPose=wonderAt(t,2.28,2.65,3.05,3.54),wonder=ideaPose.weight;
  const draw=smooth(3.65,5.02,t);
  const lift=smooth(3.35,3.51,t)-smooth(3.51,3.65,t)+smooth(5.02,5.40,t);
  const done=smooth(5.03,5.50,t);
  const nib=u=>[484+47*u,378-5*u+3.7*Math.sin(u*tau*3)];
  const [nx,ny]=nib(draw);
  const contact=3.35;
  const pencilAngle=-51*(1-smooth(contact,3.63,t)),theta=pencilAngle*Math.PI/180;
  const grip=[nx-20*Math.cos(theta)+26*Math.sin(theta)-15*done,ny-26*Math.cos(theta)-20*Math.sin(theta)-24*lift];
  const v=actor(t,{blinks:[1.76, 3.09],...step,y:574,s:.95,sit:seat,
    lean:6*smooth(1.66,1.90,t)+ideaPose.lean+11*smooth(3.59,4.42,t)-13*done,
    tilt:4*seat+ideaPose.tilt+6*smooth(3.05,3.52,t)-14*done,
    look:.55*seat-1.43*wonder-.67*done,smile:done,surprise:ideaPose.surprise,
    audience:smooth(5.21,5.58,t)*.7,
    farArm:[121-28*step.stride.swing+13*seat,88-31*step.stride.swing-27*seat],hand:grip,reach:smooth(2.95,contact,t)});
  const palm=t<contact?grip:v.hand;
  const pencil=group(...palm,path('M-18 -24L-13 -28L21 21L20 26L14 24Z',R,I,3.4)+
    path('M10 18L16 13L20 26Z',I,I,2)+line(-11,-22,-16,-18,W,3),1,pencilAngle);
  const ink=draw?path('M'+Array.from({length:47},(_,i)=>nib(i*draw/46).join(' ')).join('L'),'none',T,3.2):'';
  return rect(625,79,322,230,25,L,G,4)+dot(863,141,36,'#f4ac92')+cloud(715+9*t,177,.66)+
    line(786,80,786,308,W,12)+line(625,223,945,223,W,12)+ground(78,576,1046)+
    line(289,504,273,574,I,8)+line(393,504,400,574,I,8)+rect(252,488,168,20,10,T)+
    line(469,415,449,573,I,14)+line(974,415,992,573,I,14)+
    book(815,538,133,36,R)+book(828,501,142,34,T)+
    rect(412,389,610,25,8,B)+
    path('M420 388L430 371L527 361L575 371L652 356L691 387Z',W,I,4)+
    line(575,373,582,386,D,3)+line(600,370,646,365,G,2.5)+line(605,376,657,371,G,2.5)+
    path('M897 383L945 256L845 167','none',I,12)+dot(945,256,13,W,I)+
    path('M860 155Q788 117 756 211L856 243Q886 194 860 155Z',T)+line(766,215,846,240,R,8)+
    rect(848,373,109,14,7,I)+rect(727,316,61,70,10,W)+path('M790 326q49 0 25 32q-8 12 -25 10')+
    line(742,335,742,353,R,5)+pulses(748,305,t)+
    ink+v.svg+pencil+v.grip+idea(510,170,smooth(2.48,2.78,t)*(1-smooth(3.48,3.87,t)));
}
function orbit(t,entry=0){
  const launch=smooth(.56,2.86,t),rise=smooth(.45,1.00,t),seat=smooth(2.46,2.98,t);
  const x=mix(188+entry,616,launch);
  const y=mix(411,296,launch)-59*Math.sin(launch*Math.PI);
  const hop=smooth(.10,.45,t)*(1-rise);
  const greet=smooth(3.15,3.63,t)*(1-smooth(4.58,5.20,t));
  const phase=-2.20+(t/6)*tau;
  const rx=457,ry=125,angle=-12;
  const ring=content=>group(652,432,content,1,angle);
  const globe=dot(652,432,188,T,I,6)+
    path('M481 387Q513 276 583 284T675 367Q700 432 616 460Q581 485 598 540Q547 543 537 481L500 455Z',B,'none')+
    path('M827 448Q782 411 744 464Q728 488 737 506Q778 563 688 611Q808 586 827 448Z',L,'none');
  const moon=ring(group(rx*Math.cos(phase),ry*Math.sin(phase),
    dot(0,0,44,R,I,5)+dot(-13,-13,11,'#f7b19c')+dot(13,16,7,'#f7b19c'),1,angle+t*30));
  const front=Math.sin(phase)>0;
  const float=Math.sin(launch*Math.PI);
  const v=actor(t,{blinks:[0.42, 2.77],x,y,s:.48,sit:seat,dangle:seat,crouch:hop,lean:8*hop-9*float,
    tilt:-9*rise+21*greet,look:-.7*rise+1.65*greet,smile:seat,surprise:float,
    arm:[74-65*float-36*greet,87-121*float-(146+18*Math.sin(t*10))*greet],
    farArm:[110+55*float,78+91*float]});
  return star(183,151,.93)+star(996,135,.61,T)+star(370,210,.58,T)+star(1043,549,.74)+
    ring(el(0,0,rx,ry,'none',D,3,dash)+el(0,0,rx-39,ry-33,'none',B,2.8))+
    (front?'':moon)+globe+
    group(188+entry,474,dot(0,0,63,L,I,5)+dot(-20,-17,13,B)+dot(17,24,9,B)+dot(29,-13,6,B))+
    v.svg+ring(path('M-457 0A457 125 0 0 0 457 0','none',W,14)+path('M-457 0A457 125 0 0 0 457 0','none',I,4))+
    (front?moon:'');
}

function data(t,entry=0){
  const step=walk(t,.12,1.83,1054+entry,849,.88);
  const aim=smooth(1.56,2.13,t)*(1-smooth(5.00,5.56,t));
  const high=smooth(2.74,3.60,t),mark=smooth(3.65,4.71,t);
  const done=smooth(4.79,5.48,t);
  const a=Math.PI*2*mark;
  const target=[mix(670,330+55*Math.cos(a),high),mix(405,182+30*Math.sin(a),high)];
  const v=actor(t,{blinks:[1.16, 2.78],...step,dir:-1,y:555,s:.88,lean:6*aim,tilt:8*aim-17*high+8*done,
    look:.83*smooth(1.4,1.87,t)-1.67*smooth(2.54,3.29,t)+.84*done,
    smile:done,audience:done*.8,surprise:smooth(2.65,2.93,t)*(1-smooth(3.14,3.55,t)),
    hand:[745-18*high,361-105*high+21*Math.sin(a)],reach:aim});
  const [x,y]=v.hand;
  const angle=mix(.97,Math.atan2(target[1]-y,x-target[0]),aim);
  const point=heldProp({x,y},angle,95,0,1,-1).tip;
  const tip=[point.x,point.y];
  const points=Array.from({length:75},(_,i)=>[330+55*Math.cos(i*a/74),182+30*Math.sin(i*a/74)]);
  const chart=rep(4,i=>{
    const x=131+i*150;
    const value=[25,51,32,18][i];
    const show=smooth(.14+i*.13,1.25+i*.13,t);
    const h=5+show*(value*6.55-5);
    return rect(x,553-h,98,h,9,[L,T,B,L][i],I,4)+alpha(show,txt(x+49,527-h,value,34));
  });
  return rep(4,i=>line(101,461-95*i,714,461-95*i,G,3,dash))+chart+ground(82,555,1020)+
    alpha(mark?1:0,path('M'+points.map(p=>p.join(' ')).join('L'),'none',R,6))+
    star(405,124,.72*smooth(4.47,4.79,t))+
    v.svg+alpha(aim**6,line(...tip,...target,R,2.5,'stroke-dasharray="2 8"')+dot(...target,5,R))+
    line(x+11*Math.cos(angle),y-11*Math.sin(angle),...tip,I,6)+dot(...tip,7.5,R,W,2.5)+v.grip;
}

function train(t,entry=0){
  // Horizontal tracking move. Wheels rotate by world distance, props recede with the platform.
  const camera=244*smooth(1.51,4.53,t);
  const step=walk(t,.04,4.42,161+entry,962,.72);
  const greeting=salute(t,3.74,4.32,5.46,5.94);
  const x=step.x-camera;
  const stride={...step.stride,feet:step.stride.feet.map(p=>({...p,x:p.x-camera}))};
  const v=actor(t,{blinks:[1.81, 3.71],x,stride,y:574,s:.72,dir:1,lean:greeting.lean,
    tilt:greeting.tilt,look:greeting.look,smile:greeting.smile,
    hand:[x+105+greeting.dx,308+greeting.dy],reach:greeting.weight});
  const rails=rep(8,i=>line(80+i*197-camera,464,80+i*197-camera,524,G,8))+
    line(0,507,1200,507,I,7)+line(0,520,1200,520,D,4);
  const carX=-670+334*t+10*t*t;
  return cloud(430-camera*.24,166,.82)+cloud(740-camera*.24,186,.58)+stationClock(1046-camera*.36,149,t)+
    rails+group(-camera,0,trainCar(carX))+
    line(0,575,1200,575,I,6)+rep(11,i=>line(i*141-camera,594,i*141+66-camera,594,B,6))+
    keyline(v.svg)+v.svg;
}
export const scenes={1:desk,2:orbit,3:data,4:train};
