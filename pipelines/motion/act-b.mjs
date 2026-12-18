// Scenes 05–08. All geometry is projected in the same 1200 × 675 world as the hands.
import {I,T,R,P,W,L,B,G,D,rep,group,path,line,rect,el,dot,txt,ground,mix,smooth,fade,star,cloud} from "../../core/svg-rig/art.mjs";
import {actor,walk} from "../../core/svg-rig/rig.mjs";
const PI=Math.PI;
function foliage(x,y,scale,angle,fill){
  return group(x,y,path('M0 0C-46 -29 -42 -85 -12 -126C28 -96 40 -31 0 0Z',fill,I,4)
    +path('M0 -1Q2 -51 -9 -104M-2 -33L-20 -52M-3 -57L12 -81M-6 -81L-18 -92','none',W,3.2),scale,angle);
}
function beetle(x,y,t){
  const legs=Math.sin(23*t)*3;
  return group(x,y,rep(3,i=>line(-12,7*i-7-legs,12,7*i-7+legs,I,2))
      +dot(0,-10,5,I)+el(0,1,9,11,R,I,2.3)+line(0,-8,0,11,I,1.7)
      +dot(-4,0,1.9,I)+dot(4,4,1.9,I)+dot(4,-4,1.6,I),1,51);
}
const pulse=(t,a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t));

function botany(t,entry=0){
  const step=walk(t,.12,1.94,1060+entry,805,.92);
  const lift=smooth(1.48,2.64,t), hunt=smooth(2.64,3.94,t), follow=smooth(4.12,5.28,t);
  const found=pulse(t,3.53,3.82,4.05,4.38);
  const a=actor(t,{blinks:[1.38, 3.54],...step,y:578,s:.92,dir:-1,lean:lift*10-8*found,tilt:8-17*lift+8*hunt,
    look:.7-1.2*lift+.6*hunt,surprise:found,smile:smooth(4.65,5.18,t),
    hand:[step.x-90-37*lift-18*hunt+23*follow,380-98*lift+41*hunt-19*follow]});
  const angle=(20-48*lift+4*hunt-2*follow)*PI/180;
  const [hx,hy]=a.hand,dx=-Math.cos(angle),dy=Math.sin(angle);
  const cx=hx+191*dx,cy=hy+191*dy;
  const bugX=485+24*follow,bugY=259-20*follow;
  const plant=path('M388 487Q335 329 386 141','none',T,10)
    +foliage(366,259,1.44,-45,B)+foliage(370,384,1.49,-60,T)
    +foliage(366,216,1.02,30,B)+foliage(383,427,1.21,57,B)
    +foliage(366,335,1.92,61,T)+beetle(bugX,bugY,4.12+follow);
  const artwork=plant+path('M233 454H525L483 577H275Z',R)+rect(218,431,322,34,10,W)
    +line(270,487,287,548,'#f8b09c',6);
  // Reproject the same branch and moving insect through the circular lens.
  const enlarge=`<defs><clipPath id="lens05"><circle cx="${cx}" cy="${cy}" r="92"/></clipPath></defs>`
    +`<g clip-path="url(#lens05)">`+dot(cx,cy,94,'#ecf5f3')
    +group(cx,cy,group(-cx,-cy,artwork),1.87)+'</g>';
  const glass=line(hx-dx*18,hy-dy*18,cx,cy,I,20)
    +line(hx-dx*17,hy-dy*17,hx+dx*61,hy+dy*61,T,10)
    +enlarge+dot(cx,cy,96,'none',I,9)+dot(cx,cy,89,'none',W,4)
    +group(cx,cy,path('M-68 -28Q-58 -55 -30 -66','none',W,8));
  const sparkle=pulse(t,3.47,3.82,4.04,4.72);
  return el(383,578,264,17,G,'none')+artwork+a.svg+glass+a.grip
    +fade(sparkle,star(cx+80,cy-94,.84,R)+star(cx+112,cy-109,.42,T));
}

function lever(t,entry=0){
  const approach=walk(t,.14,1.52,116+entry,240,.84);
  const leave=walk(t,3.91,4.94,240,157,.84);
  const step=t<3.91?approach:leave;
  const dip=smooth(1.84,2.68,t),pull=pulse(t,1.68,2.62,2.91,3.64);
  const touch=pulse(t,1.06,1.72,3.01,3.78);
  // Opposing moments about (747,403) are equal: 1 × 320 and 2 × 160.
  // The host presses down then eases the beam back to a level hold.
  const deg=8-14*dip+6*smooth(2.75,3.72,t);
  const rad=deg*PI/180;
  const toWorld=(x,y)=>[747+x*Math.cos(rad)-y*Math.sin(rad),403+x*Math.sin(rad)+y*Math.cos(rad)];
  const contact=toWorld(-390,-23);
  const a=actor(t,{blinks:[1.54, 3.87],...step,y:568,s:.84,lean:touch*8+pull*13,crouch:.67*pull,
    hand:contact,reach:touch,tilt:8*touch+7*pull-6*smooth(4.62,5.02,t),
    look:.7*touch-.4*smooth(4.4,5,t),smile:smooth(4.57,5.10,t),audience:smooth(4.83,5.45,t)});
  const balance=smooth(3.7,4.22,t);
  const guide=path('M337 403H1074','none',D,3,'stroke-dasharray="7 12"')
    +group(747,403,rect(-409,-16,739,32,12,T)
      +rep(9,i=>line(-320+i*80,-13,-320+i*80,i%2? -5:1,W,3))
      +dot(-320,-66,49,R,I,5)+txt(-320,-57,'1 kg',27,W)
      +rect(85,-162,150,145,13,W)
      +path('M85 -116H235M138 -162V-99L160 -114L182 -99V-162',B,I,4)
      +txt(160,-49,'2 kg',34),1,deg);
  const arrow=pulse(t,1.67,1.96,2.69,3.02);
  return ground(80,570,1056)+path('M659 568L747 385L836 568Z',L)+dot(747,532,12,W,I,4)
    +guide+dot(747,403,18,W,I,6)+dot(747,403,6,T)
    +fade(arrow,group(0,22*dip,path('M435 132V199M421 186L435 200L449 186','none',R,6)))
    +fade(balance,group(0,8*(1-balance),path('M427 447V463H747V447M747 463H907V447M587 449V463','none',D,4)
      +dot(587,463,5,T)+dot(747,463,5,T)+dot(907,463,5,T)
      +group(747,163,dot(0,0,32,L,T,4)+path('M-14 0L-4 10L15 -11','none',T,6))))
    +a.svg;
}

function kitchen(t,entry=0){
  const press=pulse(t,1.22,1.93,2.18,2.79), power=smooth(1.90,2.06,t);
  const boiling=smooth(2.32,3.57,t),whistle=pulse(t,3.22,3.56,3.73,4.16);
  const feint=pulse(t,2.58,3.19,3.27,3.54),relief=smooth(4.45,5.03,t);
  const step=t<3.4?walk(t,.05,1.64,111+entry,339,.88):walk(t,3.4,4.38,339,194,.88);
  const x=step.x;
  const reach=press+pulse(t,3.2,3.61,4.15,4.91);
  const startled=pulse(t,3.12,3.53,3.97,4.5);
  const a=actor(t,{blinks:[0.92, 3.52, 3.82],...step,s:.88,y:569,crouch:.91*press+.34*whistle,lean:18*press+14*feint-13*startled,
    hand:[mix(462+6*power,x+94,smooth(2.82,3.2,t)),mix(461,294,smooth(2.82,3.2,t))],reach,
    tilt:17*press-9*feint-16*startled-6*relief,look:press-boiling,smile:relief,surprise:startled,
    audience:smooth(5.12,5.58,t)});
  const steamFlow=rep(3,i=>{
    const amp=Math.sin(4*t+i*2.1)*10;
    const height=boiling*(111+22*Math.sin(3*t+i)+48*whistle);
    return group(482+12*i,268-.34*12*i,path(`M0 0 C${amp-16} ${-height*.28} ${amp+22} ${-height*.44} ${amp+3} ${-height*.63} S${amp-10} ${-height*.87} ${amp} ${-height}`,'none',i===1?T:D,5));
  });
  const lidLift=-(2.6+5.6*whistle)*boiling*(1-Math.cos(19*t))*.5;
  return ground(73,571,1045)+rect(450,493,580,76,16,L)
    +rect(445,434,125,103,17,W)+rect(456+5*power,446,26,30,7, power>.55?R:B,I,4)
    +dot(965,532,11,B,I,4)+fade(power,dot(965,532,11,R,I,4))
    +path('M852 302Q1053 203 1026 392Q1008 461 893 455','none',I,31)
    +path('M656 350L513 258L475 271Q552 335 590 453L640 422Z',T)
    +path('M604 484Q558 345 687 238H857Q950 335 916 484Q787 504 604 484Z',T)
    +path('M659 402Q644 366 684 310','none',L,11)
    +group(764,239+lidLift,rect(-110,-32,225,34,17,W)+dot(0,-51,19,I),1,boiling*1.3*Math.sin(t*19))
    +rep(3,i=>path(`M${710+51*i} 441q-20 -17 0 -40t0 -35`,'none',W,5))
    +fade(boiling,steamFlow)+fade(whistle,path('M886 171l26 -25M902 195l34 -4','none',R,6))
    +a.svg;
}
function mountain(x,y,s,c){
  return group(x,y,path('M-363 77L-142 -216L-117 -204L-5 -432L155 -210L174 -222L330 35L330 100H-363Z',c,I,4)
    +path('M-99 -242L-5 -432L109 -274L48 -296L19 -242L-19 -299L-52 -266Z',W,I,4),s);
}
function summit(t,entry=0){
  const step=walk(t,.12,4.94,143+entry,893,.55), x=step.x;
  const slope=-.263, floor=x=>638+slope*x, y=floor(x);
  const progress=(x-(143+entry))/(750-entry);
  const end=smooth(4.68,5.27,t), cheer=smooth(4.94,5.48,t);
  // The tip stays planted for 60% of each stride. The shaft always measures
  // 133 world units from hand to ground, even during the recovery arc.
  const stride=progress*10,phase=stride%1;
  const recovery=smooth(.60,1,phase);
  const tipX=143+entry+91+(Math.floor(stride)+recovery)*(75-entry/10);
  const tipY=floor(tipX)-16*Math.sin(PI*recovery);
  const hx=x+79,hy=tipY-Math.sqrt(133**2-(tipX-hx)**2);
  const a=actor(t,{blinks:[1.5, 4.93],...step,y,s:.55,slope,lean:12*(1-end),tilt:5-13*end,
    look:.55-.92*end,hand:[hx,hy],back:[x-63,y-210],backReach:cheer,
    smile:cheer,audience:.8*cheer});
  const mastX=1060,mastY=floor(mastX);
  const breeze=6*Math.sin(6*t);
  const flag=group(mastX,mastY,line(0,0,0,-195,I,6)+dot(0,-201,6,I)
    +path(`M0 -190 Q26 ${-197+breeze} 48 -185 T96 ${-179-breeze} L76 ${-152-breeze} L96 ${-125-breeze} Q70 ${-114-breeze} 48 -129 T0 -134 Z`,R,I,4));
  const hikingPole=line(tipX,tipY,...a.hand,I,6)
    +line(a.hand[0],a.hand[1],mix(a.hand[0],tipX,.17),mix(a.hand[1],tipY,.17),T,9)
    +dot(tipX,tipY,4.5,I);
  const peak=mountain(839-50*progress,545,.81,L)+mountain(551-72*progress,554,1.06,B);
  const trail=path(`M38 ${floor(38)} L1158 ${floor(1158)} V680 H38Z`,P,'none')
    +line(43,floor(43),1156,floor(1156),I,6)
    +rep(23,i=>{
      const at=91+45*i;
      return line(at,floor(at)+18,at+13,floor(at+13)+18,at<x?R:G,4);
    });
  return dot(858-16*progress,159,81,'#f7d9ce')+cloud(283-27*progress,164,.72)+peak
    +cloud(702-67*progress,286,.64)+cloud(265-77*progress,335,.54)
    +trail+flag+a.svg+hikingPole+a.grip+fade(cheer,star(791,136,.78,R)+star(762,159,.43,T));
}
export const scenes={5:botany,6:lever,7:kitchen,8:summit};
