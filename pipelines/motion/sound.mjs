// Original mallet score and tactile cues. One phrase = 8 beats at 80 bpm.
import {writeFileSync} from 'node:fs';
import {catalog} from './stage.mjs';
import {walk} from '../../core/svg-rig/rig.mjs';
const sr=48000,tau=Math.PI*2,size=6*sr;
const note=n=>440*2**((n-69)/12);
const chords=[[50,57,62,66,69,76],[47,54,62,66,69,73],[43,50,59,62,69,74],[45,52,61,64,69,71],
 [43,50,59,62,66,69],[50,57,62,66,69,73],[52,59,62,67,71,74],[45,52,61,64,71,76],
 [47,54,62,66,69,73],[43,50,59,62,69,74],[45,52,59,64,67,73],[50,57,62,66,69,74]];
const walks=[[[.08,1.78,116,335,.95]],[],[[.12,1.83,1054,849,.88]],[[.04,4.42,161,962,.72]],[[.12,1.94,1060,805,.92]],
 [[.14,1.52,116,240,.84],[3.91,4.94,240,157,.84]],[[.05,1.64,111,339,.88],[3.4,4.38,339,194,.88]],[[.12,4.94,143,893,.55]],
 [[.08,1.45,124,336,.85],[2.25,2.99,336,258,.85]],[[.08,1.46,1052,763,.89],[2.13,3.49,763,960,.89]],[],[[.04,1.17,195,357,.77],[2.93,5.87,357,918,.77]]];
function sound(id){
 const l=new Float32Array(size),r=new Float32Array(size);
 let seed=923*id;
 const random=()=>((seed=(1664525*seed+1013904223)>>>0)/2147483648-1);
 function add(at,len,amp,fn,pan=0){
   const a=Math.round(at*sr),n=Math.min(size-a,Math.round(len*sr));
   for(let j=0;j<n;j++){
     const v=fn(j/sr,j/n)*amp*Math.min(1,j/70,(n-j)/180);
     l[a+j]+=v*(1-.42*pan);r[a+j]+=v*(1+.42*pan);
   }
 }
 function pluck(at,hz,amp=.1,len=.65,pan=0){
   add(at,len,amp,(t,u)=>Math.exp(-5.4*u)*Math.min(1,t*275)*(Math.sin(tau*hz*t)+.21*Math.sin(tau*hz*2.003*t)+.1*Math.sin(tau*hz*3.98*t)*Math.exp(-15*u)),pan);
 }
 function hush(at,len,amp=.06,cut=.12,pan=0){
   let lp=0;
   add(at,len,amp,(t,u)=>(lp+=cut*(random()-lp))*Math.sin(Math.PI*u)**.65,pan);
 }
 const chord=chords[id-1];
 for(const bar of [0,3]){
   pluck(bar+.022,note(chord[0]),.116,2.82,-.18);
   [1,2,3].forEach((j)=>pluck(bar+.07*j,note(chord[j]),.043,2.6,(j-2)*.73));
   const order=[[4,3,5],[3,4,2],[2,4,3],[4,5,4]][(id+(bar?1:0))%4];
   if(id!==9)order.forEach((j,k)=>pluck(bar+[.75,1.5,2.625][k],note(chord[j]),[.064,.045,.03][k],1.14,.4-.38*k));
 }
 for(const w of walks[id-1]){
   const n=walk(0,...w).stride.count;
   for(let j=1;j<=n;j++){
     const at=w[0]+(w[1]-w[0])*j/n-.03;
     const pan=(w[2]+(w[3]-w[2])*j/n-600)/600;
     hush(at-.055,.119,.13,.16,pan);pluck(at,117+9*(j%2),.102,.135,pan);
   }
 }
 const chime=at=>[0,1].forEach(j=>pluck(at+j*.092,note(chord[4+j]+12),.092-j*.021,.72,.1+j*.16));
 const tap=at=>{pluck(at,317,.134,.132);hush(at,.063,.24,.31)};
 switch(id){
   case 1:pluck(2.26,127,.17,.34);chime(2.62);tap(3.35);for(let i=0;i<6;i++)hush(3.65+i*.219,.21,.126,.29,-.12);break;
   case 2:hush(.47,1,.19,.04,-.4);pluck(.54,224,.13,.7);pluck(2.87,161,.18,.4);chime(3.62);break;
   case 3:[196,294,246,165].forEach((n,i)=>pluck(.68+i*.139,n,.08,.31));tap(2.13);hush(3.65,1.06,.11,.25,-.4);chime(4.65);break;
   case 4:hush(.02,5.61,.34,.019);for(let j=0;j<16;j++){hush(.11+j*.32,.136,.108,.095,j/8-1)}
     for(const f of [392,493.88])add(1.54,.88,.031,(t,u)=>Math.sin(tau*(f-10*u)*t)*Math.sin(u*Math.PI)**2);break;
   case 5:hush(1.56,1.08,.156,.086,.14);chime(3.79);break;
   case 6:tap(1.72);pluck(2.64,128,.12,.45);tap(3.68);chime(3.96);break;
   case 7:tap(1.95);hush(2.31,3.68,.098,.27,.35);
     add(3.16,.92,.057,(t,u)=>Math.sin(tau*t*(693+65*u+2*Math.sin(t*25)))*Math.sin(Math.PI*u)**2,.3);break;
   case 8:hush(.03,5.83,.189,.017);for(let j=1;j<=10;j++)pluck(.12+.482*j,442+random()*35,.105,.092,j/7-.7);chime(5.27);break;
   case 9:tap(1.88);for(let j=0;j<8;j++)pluck(1.98+j*.46,220*2**(Math.min(1,Math.max(0,(1.98+j*.46-4.32)/.94))),.085+.1*Math.min(1,Math.max(0,(j-2)/2)),.43,.1);break;
   case 10:tap(1.83);hush(2.06,1.31,.158,.076,.24);for(let i=0;i<3;i++)hush(3.97+i*.2,.35,.135,.28);chime(4.82);break;
   case 11:hush(.27,1.83,.16,.04);pluck(2.02,143,.13,.3);add(2.3,2.14,.059,(t,u)=>Math.sin(tau*t*(280-100*u))*Math.sin(u*Math.PI));pluck(4.4,86,.18,1.4);break;
   case 12:pluck(1.44,897,.119,.32);hush(2.07,.66,.21,.2);tap(2.71);hush(2.4,3.6,.119,.39);
     for(let j=0;j<49;j++)pluck(2.86+j*.061,830+random()*438,.028,.07,random());break;
 }
 const pcm=Buffer.alloc(size*4);
 for(let j=0;j<size;j++){
   const gain=Math.min(1,(size-j)/6700);
   for(const [k,v] of [[0,l],[1,r]])pcm.writeInt16LE(Math.round(32760*Math.tanh(v[j]*gain*1.8)),j*4+k*2);
 }
 return pcm;
}
if(process.argv[1]?.endsWith('sound.mjs')){
 const dir=process.argv[2];
 for(const item of catalog)if(!process.argv[3]||Number(process.argv[3])===item.id)writeFileSync(dir+'/'+item.slug+'.pcm',sound(item.id));
 writeFileSync(dir+'/catalog.json',JSON.stringify(catalog,null,2));
}
