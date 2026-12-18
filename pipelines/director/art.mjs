import {I,T,R,W,L,B,rep,group,path,line,rect,el,dot,txt,star,mix,smooth,fade,clamp} from '../../core/svg-rig/art.mjs';
import {actor,walk} from '../../core/svg-rig/rig.mjs';
import {face} from '../../episodes/01-ep01-short/scenes/birthdayArt.ts';
import {story,current} from './timeline.mjs';
export * from '../../core/svg-rig/art.mjs';
export const paper='#faf8f1',sun='#ffca5c',night='#182e3a',quiet='#49676b',clay='#bd442e',green='#086b63';
export const rise=(t,start,d=.38)=>smooth(start,start+d,t);
export const pop=(t,start,d=.36)=>{const a=rise(t,start,d);return a+.145*Math.sin(a*Math.PI)};
export const put=(x,y,u,art,s=1,rot=0)=>u<.001?'':group(x,y,art,s*u,rot);
export const label=(x,y,text,size=22,c=quiet)=>txt(x,y,text,size,c,900);
export const thin=(x,y,text,size=27,c=quiet)=>txt(x,y,text,size,c,700);
export const scaleXY=(x,y,sx,sy,art)=>`<g transform="translate(${x} ${y}) scale(${sx} ${sy})">${art}</g>`;
export function marker(x,y,w,u=1,c=sun,h=22){
 return u<=0?'':group(x-w/2,y,path('M0 0l'+w*u+' -5l-4 '+h+'L4 '+(h-5)+'Z',c,'none'));
}
export const ray=(x,y,t,start,c=R,s=1)=>t<start?'':group(x,y,rep(7,i=>{
 const u=rise(t,start+.018*(i%3),.58),r=24+u*41;
 return fade(u>0?1-u:0,group(0,0,line(0,-r,0,-r-22*Math.sin(u*Math.PI),c,6),1,i*360/7));
}),s);
export const portrait=(x,y,i,s=1,col=L)=>group(x,y,dot(0,0,66,col,I,4)+group(0,-8,face(i),.86),s);
export function calendar(i,t,flip,question=false){
 const col=i?R:T,k=rise(t,flip,.42);
 const inside=k<.5||question?txt(0,67,'?',118,I):txt(0,70,'17',119,I);
 const top=k<.5||question?'SINH NHẬT':'THÁNG 6';
 return rect(-107,-93,232,226,20,B,'none')+rect(-116,-103,232,226,20,W,I,5)+
 path('M-116 -40V-82Q-116 -103 -94 -103H94Q116 -103 116 -82V-40Z',col,I,5)+
 label(0,-60,top,23,W)+line(-67,-118,-67,-92,I,12)+line(67,-118,67,-92,I,12)+
 scaleXY(0,32,1,Math.max(.02,Math.abs(2*k-1)),group(0,-32,inside))+
 portrait(0,124,i,.55,i?'#ffddcd':L);
}
export const sky=(x,y,s=1)=>group(x,y,star(0,0,.68,T)+dot(22,-17,3,R)+star(31,7,.32,R),s);
export const pointer=(v,s,dir,angle)=>{
 const [x,y]=v.hand,r=angle*Math.PI/180,dx=s*Math.cos(r)*dir,dy=s*Math.sin(r);
 const X=x+145*dx,Y=y+145*dy;
 return `<g data-tip="${[x,y,X,Y,s].join(' ')}">`+
 line(x-19*dx,y-19*dy,X,Y,W,12*s)+line(x-19*dx,y-19*dy,X,Y,I,6.5*s)+dot(X,Y,9*s,R,W,2.8*s)+v.grip+'</g>';
};
// upper arm, forearm, baton, lean, tilt, vertical gaze, surprise, audience, smile, far arm, forearm, dip
const poses={
 rest:[98,43,34,0,0,0,0,0,0,125,73,0],
 scan:[77,-19,-12,6,-5,-.44,0,0,0,130,66,0],
 high:[47,-40,-31,8,-12,-.8,.3,0,0,131,80,0],
 low:[69,5,15,11,9,.67,0,0,0,140,82,.1],
 think:[104,2,26,0,10,.14,0,.82,0,135,48,0],
 shrug:[98,22,36,-3,-7,-.3,.24,1,0,166,226,0],
 yes:[72,-26,-4,4,4,0,0,.87,1,128,70,0],
 startle:[107,3,-29,-10,-14,-.85,1,.12,0,161,140,.24],
 point:[37,-24,-1,8,-3,-.12,.18,0,0,145,97,0],
 lowPoint:[44,-2,20,10,6,.5,0,0,0,138,87,0],
 taDa:[64,-36,-22,0,-7,-.2,.3,.83,1,162,213,0],
 bow:[85,16,19,9,15,.68,.12,.8,.8,125,74,.15],
 watch:[96,29,28,0,-10,-.7,.2,0,0,123,67,0]
};
export function host(t,x,keys,{y=558,s=.9,dir=1,route,blinks=[],floor=true}={}){
 let j=keys.findLastIndex(k=>k[0]<=t);
 j=Math.max(0,j);
 const [a,from]=keys[j],[b,to]=keys[j+1]??keys[j];
 const cfg=poses[from].map((n,i)=>mix(n,poses[to][i],rise(t,a-(i===5?.065:0),Math.max(.001,b-a))));
 const [upper,lower,stick,lean,tilt,look,surprise,audience,smile,far,fore,crouch]=cfg;
 const step=route?walk(t,...route,s):{x},swing=step.stride?.swing??0;
 const v=actor(t,{...step,y,s,dir,arm:[upper+15*swing,lower+11*swing],farArm:[far-24*swing,fore-27*swing],lean,tilt,look,surprise,audience,smile,blinks,crouch});
 return (floor?el(step.x,y+4,102*s,9*s,'#ceded9','none'):'')+v.svg+pointer(v,s,dir,stick+5*swing);
}
export function ribbon(t){
 const list=story.chapters,k=list.indexOf(current(list,t));
 const u=rise(t,9.45,.4)*(1-rise(t,82.64,.32));
 return fade(u,rep(list.length,i=>{
   const x=102+i*256,end=list[i+1]?.at??story.duration;
   const p=clamp((t-list[i].at)/(end-list[i].at));
   return line(x,608,x+228,608,'#cfdbd8',5)+(p?line(x,608,x+228*p,608,T,5):'')+
     (i===k?dot(x+228*p,608,6.5,R,W,2):'')+
     label(x+114,642,'0'+(i+1)+'   '+list[i].title.toUpperCase(),18,i===k?green:'#677e80');
 }));
}
export const page=(body,bg=paper,width=1920)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${width*9/16}" viewBox="0 0 1200 675" stroke-linecap="round" stroke-linejoin="round" font-family="Lato,sans-serif">`+rect(0,0,1200,675,0,bg,'none')+body+'</svg>';
