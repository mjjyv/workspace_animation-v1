// 09–12. All timing is local to each six-second shot.
const pi=Math.PI, tau=2*pi;
const fraction=(v,a,b)=>Math.max(0,Math.min(1,(v-a)/(b-a)));
function ramp(v,a,b){const k=fraction(v,a,b); return k*k*(3-2*k)}
const hold=(v,a,b,c,d)=>ramp(v,a,b)*(1-ramp(v,c,d));
const alpha=(k,s)=>k<.001?'':`<g opacity="${k}">${s}</g>`;
const blend=(a,b,k)=>a+(b-a)*k;
const spark=(x,y,k,r=1)=>alpha(Math.sin(pi*k),group(x,y,star(0,0,.66,R),r*(.4+.6*Math.sin(k*pi)),k*40));

import {I,T,R,P,W,L,B,G,D,rep,group,path,line,rect,el,dot,txt,ground,star,cloud} from '../../core/svg-rig/art.mjs';
import {actor,walk,pose} from '../../core/svg-rig/rig.mjs';

// A finger closes the switch. Hold the pitch constant during the amplitude
// change, then keep the amplitude fixed while the wave gets denser.
function sound(t,entry=0){
  const s=.85, y=563, tap=1.88;
  const step=t<2.25?walk(t,.08,1.45,124+entry,336,s):walk(t,2.25,2.99,336,258,s);
  const push=hold(t,1.33,tap,2.04,2.31), listen=hold(t,2.48,3.12,4.01,4.42);
  const startle=hold(t,2.04,2.22,2.38,2.72), happy=ramp(t,5.22,5.53);
  const v=actor(t,{blinks:[1.13, 2.27, 4.1],...step,y,s,dir:1,lean:9*push-9*startle,look:-.29*listen+.43*happy,
    tilt:5*push-8*listen+7*happy,surprise:startle,smile:happy,audience:happy,
    hand:[blend(478,step.x+66,listen),blend(307,286,listen)],reach:push+listen});
  const amp=36+49*ramp(t,2.88,3.72), freq=2+2*ramp(t,4.32,5.26);
  const elapsed=Math.max(0,t-tap), on=ramp(t,tap,tap+.12);
  const beat=on*(.5-.5*Math.cos(tau*elapsed*2.1));
  const speaker=rect(445,191,180,368,22,I)+rect(458,204,154,341,12,W,I,3)+
    dot(535,261,32,T,I)+dot(535,261,12,I)+
    rect(465,294,26,26,9,on>.4?T:L,I,3)+dot(478,307,5,R)+
    dot(535,430,67,L,I)+dot(535,430,44+beat*5,T,I)+dot(535,430,17+beat*3,W,I)+
    rep(3,i=>{const a=(elapsed*1.34+i/3)%1;return alpha(on*Math.sin(a*pi),path(`M${636+48*a} ${414-36*a}q${14+25*a} ${16+36*a} 0 ${32+72*a}`,'none',R,5-2*a))});
  const sx=711, sy=364, span=370, visible=ramp(t,tap+.09,tap+.88);
  const wavePoint=u=>[sx+u*span,sy-amp*Math.sin(tau*u*freq)];
  const wave='M'+rep(161,i=>wavePoint(i/160*visible).join(' ')+' ');
  const dim=hold(t,2.58,2.88,4.01,4.29), density=ramp(t,4.14,4.49);
  const chart=rect(679,153,433,363,29,W,G,3)+
    alpha(1-ramp(t,1.75,1.93),txt(895,228,'Sóng âm',39))+
    rep(5,i=>line(711,sy+(i-2)*45,1080,sy+(i-2)*45,i===2?B:G,i===2?3:2,i===2?'':'stroke-dasharray="4 10"'))+
    alpha(visible,path(wave,'none',T,7)+dot(...wavePoint(visible),7,R))+
    alpha(dim,txt(895,228,'Biên độ',39)+line(757,sy-amp,757,sy,R,4)+
      rep(2,i=>line(747,sy-i*amp,767,sy-i*amp,R,4))+dot(757,sy-amp,6,R))+
    alpha(density,txt(895,228,'Tần số',39)+rep(4,i=>alpha(ramp(t,4.33+i*.17,4.51+i*.17),dot(...wavePoint((i+.25)/freq),7,R,W,3))));
  return ground(70,564,603)+chart+speaker+v.svg+spark(462,270,fraction(t,1.86,2.32));
}

// The selected volume starts as a 38-unit spine. Its cover is foreshortened
// until pulled clear of the other volumes. The hand stays on the right edge.
function library(t,entry=0){
  const s=.89, y=581;
  const step=t<2.13?walk(t,.08,1.46,1052+entry,763,s):walk(t,2.13,3.49,763,960,s);
  const pick=hold(t,1.23,1.83,1.99,2.56), grasp=ramp(t,1.29,1.83);
  const pull=ramp(t,1.99,3.47), tug=hold(t,1.98,2.44,2.86,3.39), read=ramp(t,3.88,4.62);
  const inspect=hold(t,.89,1.48,1.9,2.3), found=ramp(t,5.06,5.48);
  const v=actor(t,{blinks:[1.03, 3.78],...step,s,y,dir:-1,lean:10*pick-6*tug+8*read-6*found,tilt:6*inspect+14*read-13*found,
    hand:[step.x-140+44*pull,354-18*Math.sin(pull*pi)+22*read],reach:grasp,
    look:.45*inspect+.9*read-.93*found,smile:found,audience:found,
    surprise:hold(t,4.7,4.91,5.01,5.33)});
  const shelf=(row,bottom)=>group(145,bottom,rep(11,i=>{
    if(row===1&&i===10)return '';
    const h=[117,132,109,126][(i+row)%4], c=[T,L,W,R][(i+2*row)%4], X=12+i*43;
    return rect(X,-h,39,h,4,c,I,4)+line(X+8,-h+23,X+31,-h+23,I,3)+line(X+8,-16,X+31,-16,I,3);
  })+rect(-16,0,525,16,5,W,I,4));
  const shelves=rect(134,94,513,479,16,L)+rect(147,108,487,459,8,B,'none')+
    shelf(0,258)+shelf(1,411)+shelf(2,564);
  const [x,h]=t<1.83?[623,354]:v.hand;
  const width=38+48*ramp(t,2.19,2.96), op=ramp(t,3.94,4.75), turn=Math.cos(pi*op);
  const page=rect(0,-78,width,133,5,W,I,4)+
    rep(5,i=>line(12,-55+i*17,(i===4?.55:.85)*width,-55+i*17,i===0?R:D,3));
  const cover=rect(0,-80,width,137,5,R,I,4)+line(9,-77,9,54,I,3)+
    rect(14,-54,width-19,33,3,W,I,3)+line(19,-38,width-10,-38,T,3);
  const spread=group(x,h,group(-width,0,(op>0?page:'')+
    (Math.abs(turn)>.005?`<g transform="scale(${turn} 1)">${turn>0?cover:page}</g>`:'')+
    line(0,-77,0,54,I,4)),1,-6*tug+4*read);
  const dust=rep(6,i=>{
    const a=fraction(t,3.15+.05*i,3.87+.05*i);
    return alpha(Math.sin(pi*a),dot(x-44-110*a-22*Math.cos(i*3),h-69-a*(42+13*i),2+i%3,D));
  });
  return ground(86,581,1028)+shelves+v.svg+spread+v.grip+dust+
    spark(749,209,fraction(t,4.57,5.38),1.23)+spark(794,236,fraction(t,4.83,5.61),.68);
}

// Illustrative gravity well. The dotted trail is a visual guide, not an orbit
// integration. A moving point falls onto the rim where the host is pointing.
function gravity(t,entry=0){
  const cx=622, cy=386, r=174;
  const launch=ramp(t,.25,2.08), float=Math.sin(pi*launch);
  const sit=ramp(t,1.32,2.02), point=hold(t,2.16,2.83,4.46,4.92);
  const startle=hold(t,4.16,4.42,4.67,5.01), respond=ramp(t,5.11,5.55);
  const zoom=1+.082*hold(t,2.15,3.48,4.46,5.62);
  const s=.48, x=blend(966+entry,cx+13,launch), y=blend(458,cy-r+95*s,launch)-66*float;
  const settings={blinks:[1.78,4.62],x,y,s,dir:-1,sit,dangle:sit*.8,tilt:12*point-11*startle,
    arm:[100+45*float-64*point,48+78*float-38*point],farArm:[114+42*float,89+80*float],
    lean:13*float+6*point-14*startle,look:.83*point,audience:respond,smile:respond,surprise:startle};
  const v=actor(t,settings);
  const stars=[[157,271],[307,137],[1102,226],[237,459],[942,119],[792,557],[1049,486],[412,295]];
  const sky=stars.map(([x,y],i)=>star(x,y,(i%3+1)*.2+.27+.09*Math.sin(3*t+i),[T,R,D][i%3])).join('');
  const trails=rep(5,i=>group(cx,cy,el(0,0,247+57*i,97+25*i,'none',i%2?G:B,2.8),1,-13));
  const event=dot(cx,cy,r,I)+dot(cx,cy,r-11,I,W,3)+dot(cx,cy,r+8,'none',T,3);
  const front=path('M222 466C265 604 953 450 1016 297','none',P,31)+path('M222 466C265 604 953 450 1016 297','none',R,13);
  const ellipse=group(cx,cy,el(0,0,408,93,'none',T,11)+el(0,0,392,76,'none',B,4),1,-13);
  const at=a=>[blend(87,458,a),blend(177,326,a)+33*Math.sin(pi*a)];
  const travel=ramp(t,2.27,4.52);
  const trail=rep(9,i=>{
    const q=Math.max(0,travel-.017*i);
    return alpha((1-i/9)*hold(t,1.89,2.22,4.24,4.5),dot(...at(q),14-i*1.3,R));
  });
  const impact=fraction(t,4.19,4.73);
  const ripples=alpha(Math.sin(impact*pi),dot(...at(1),13+impact*41,'none',R,4));
  const [hx,hy]=v.hand, [dx,dy]=at(travel);
  const ray=alpha(point,path(`M${hx} ${hy}L${dx} ${dy}`,'none',D,2.8,'stroke-dasharray="5 8"'));
  // A local ivory keyline keeps the bent legs visible against dark ink.
  const {hip,legs,world}=pose(t,settings);
  const halo=legs.map(({knee,ankle})=>
    path('M'+world(hip)+'L'+world(knee)+'L'+world(ankle),'none',W,s*29)
  ).join('');
  const art=sky+trails+ellipse+event+front+ray+trail+ripples+halo+v.svg+
    spark(540,125,fraction(t,4.29,4.88),.92);
  return group(cx,cy,group(-cx,-cy,art),zoom);
}

function rain(t,entry=0){
  const s=.77, y=581;
  const step=t<2.93?walk(t,.04,1.17,195+entry,357,s):walk(t,2.93,5.87,357,918,s);
  const x=step.x, check=hold(t,.93,1.36,1.85,2.43), lookup=hold(t,1.55,1.89,2.22,2.74);
  const lift=ramp(t,1.87,2.42), open=ramp(t,2.39,2.8), smile=ramp(t,2.63,3.02);
  const v=actor(t,{blinks:[0.76, 2.4],...step,y,s,tilt:9*check-26*lookup,look:.6*check-1.55*lookup,smile,
    surprise:hold(t,1.4,1.62,2.03,2.36),lean:5*check-4*lift*(1-open),
    hand:[x+107,354],reach:check,back:[x-69,388-25*lift],backReach:1});
  // Place the entire prop in the rear palm reference frame. The telescopic
  // shaft extends before the ribs rotate out, and always touches the hook.
  const [ux,uy]=v.back, length=173+87*lift, top=uy-length;
  const half=17+215*open, h=127-32*open, ridge=11*open;
  const cloth=path(`M${-half} ${h}Q${-half*.73} 0 0 0Q${half*.73} 0 ${half} ${h}
    q${-half*.31} ${-ridge*2.2} ${-half*.59} 0q${-half*.43} ${-ridge*2.2} ${-half*.82} 0q${-half*.28} ${-ridge*2.2} ${-half*.59} 0Z`,R)+
    path(`M${-half*.41} ${h}Q${-half*.33} 0 0 0Q${half*.33} 0 ${half*.41} ${h}q${-half*.43} ${-ridge*2.2} ${-half*.82} 0Z`,W,I,4);
  const umbrella=group(ux,uy,path(`M0 ${-length-12}V7q0 25 -17 18q-8 -3 -7 -14`,'none',I,8)+
    group(0,-length,cloth),1,-158*(1-lift));
  const sky=cloud(193+5*t,119,.75)+cloud(958+6*t,147,1.04)+cloud(713+6*t,99,.62);
  const splash=fraction(t,1.44,1.77), drop=fraction(t,.91,1.44);
  const hit=alpha(hold(t,.91,1,1.42,1.46),group(464,blend(122,346,drop*drop),
    path('M0 -18Q-15 2 -6 7Q1 11 6 7Q14 2 0 -18Z',T,T,2)))+
    alpha(Math.sin(pi*splash),rep(4,i=>dot(464+(i-1.5)*21*splash,347-(28+i%2*17)*Math.sin(.87*pi*splash),3.4,T)));
  const drops=rep(77,i=>{
    const px=70+(i*227+13*i*i)%1060, py=62+((t*389+i*121+i*i*47)%504);
    const clear=Math.abs(px-ux);
    const edge=top+h*Math.pow(Math.min(1,clear/half),2.55);
    const hide=open>.29&&clear<half+8?ramp(py,edge-31,edge-14):0;
    return alpha((1-hide)*ramp(t,2.2+i%8*.084,2.82+i%8*.084)*.77,line(px,py,px-5,py+13+i%10,i%4?D:T,3));
  });
  const runoff=alpha(open,rep(8,i=>{
    const a=(t*1.9+i*.25)%1, side=i<4?-1:1, e=ux+half*side;
    return alpha(Math.sin(a*pi),dot(e+side*a*19,top+h+6+a*a*146,3.4,T));
  }));
  const puddles=rep(7,i=>{
    const a=(t*1.28+i*.47)%1;
    return alpha(ramp(t,2.39,3.5)*Math.sin(a*pi),el(148+i*151,585+(i%2)*19,12+28*a,3+6*a,'none',D,2.7));
  });
  return el(615,587,493,23,L,'none')+sky+drops+puddles+v.svg+umbrella+v.backGrip+hit+runoff;
}
export const scenes={9:sound,10:library,11:gravity,12:rain};
