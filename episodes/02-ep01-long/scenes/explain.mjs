import {I,T,R,W,L,B,rep,group,path,line,rect,el,dot,txt,star,mix,fade,paper,sun,quiet,clay,green,rise,pop,put,label,thin,marker,ray,portrait,calendar,sky,host,clamp} from '../../../pipelines/director/art.mjs';
import {atWord,probability,spokeCount} from '../../../pipelines/director/timeline.mjs';
const anyPair=atWord('bất kỳ cặp'),startCount=atWord('họ tạo ra'),pairCount=probability(23).pairs;
export function question(t){
 const u=rise(t,26.42,.75),v=rise(t,27.35,.61);
 return sky(152,158)+sky(999,503)+
   txt(600,142,'Vì sao dễ đoán sai?',67)+
   line(424,312,424+u*352,312,T,8)+
   portrait(424,312,0,1.44,L)+put(776,312,pop(t,26.62,.52),portrait(0,0,1,1.44,'#ffe0cd'))+
   put(600,313,pop(t,27.24,.36),dot(0,0,39,sun,I,4)+txt(0,13,'1',40))+
   fade(v,marker(600,493,183,1,sun,22)+txt(600,501,'Hai người, một cặp.',43));
}
// One stable identity per node. First the viewer and 22 others, then 23 peers.
export function graph(t,{x=341,y=307,r=226,relocate,spokes,links,highlight,portraits=1,first=0}){
 const node=(i)=>{
   const a=-Math.PI/2+2*Math.PI*(i===0?0:mix((i-.5)/22,i/23,relocate)),rad=i===0?relocate*r:r;
   return [x+Math.cos(a)*rad,y+Math.sin(a)*rad];
 };
 const pts=Array.from({length:23},(_,i)=>node(i));
 let net='',front='',idx=0;
 for(let i=0;i<23;i++)for(let j=i+1;j<23;j++){
   const u=i===0?clamp(spokes-j+1):clamp(links-idx++);
   if(!u)continue;
   const [ax,ay]=pts[i], [bx,by]=pts[j];
   const stroke=i===0?mix(4,1.9,relocate):1.7;
   net+=line(ax,ay,mix(ax,bx,u),mix(ay,by,u),i===0&&!relocate?T:'#75ada7',stroke);
 }
 if(highlight){
   const [a,b,u]=highlight,A=pts[a],C=pts[b];
   const dx=mix(A[0],C[0],u),dy=mix(A[1],C[1],u);
   front+=line(...A,dx,dy,paper,11)+line(...A,dx,dy,R,6.5)+dot(dx,dy,8,clay);
 }
 const faces=rep(23,i=>{
   const active=highlight&&(highlight[0]===i||highlight[1]===i),[px,py]=pts[i];
   const sc=i===0?mix(1.08,.365,relocate):.365;
   const c=active?sun:i===0?'#ffdec9':W;
   return put(px,py,first?pop(t,first+i*.046,.34):1,
     fade(portraits,portrait(0,0,i,sc,c))+fade(1-portraits,dot(0,0,active?13:10,i===0||active?R:T,W,3))+
     (i===0?fade(1-relocate,rect(-50,47,100,40,20,I,'none')+label(0,75,'BẠN',22,W)):'')+
     (active?dot(0,0,26,'none',clay,3):''));
 });
 return net+front+faces;
}
export function network(t){
 const move=rise(t,41.68,.99);
 const spokes=spokeCount(t),count=22+(pairCount-22)*rise(t,startCount,1.68);
 const swap=rise(t,39.06,.28),end=rise(t,49.28,.28);
 const pairList=[[3,14],[17,9],[6,21],[12,2],[18,4]];
 let highlight=null;
 for(let i=0;i<pairList.length;i++){
   const s=anyPair+1.22*i;
   if(t>=s&&t<s+1.22)highlight=[...pairList[i],rise(t,s,.43)];
 }
 const alt=rise(t,30.7,.36),reveal=rise(t,36.62,.48);
 const first=fade(1-rise(t,38.83,.23),
   fade(1-rise(t,30.42,.28),txt(850,165,'23 người',57)+thin(850,219,'trong cùng một phòng'))+
   fade(alt,txt(862,140,'So với riêng bạn',47)+
      (t<32.44?thin(862,205,'Ai có cùng ngày sinh?'):
      txt(862,283,String(Math.floor(spokes)),119,green)+thin(862,327,'phép so sánh',29)+
      fade(reveal,marker(862,395,230,rise(t,36.83),sun,17)+label(862,410,'23 − 1 = 22',34)))));
 const cross=rise(t,40.78,.54),shift=rise(t,41.95,.33);
 const mid=fade(swap*(1-rise(t,49.05,.23)),
    fade(1-rise(t,41.7,.25),txt(863,164,'Chỉ riêng bạn?',50)+line(706,171,706+cross*318,171-cross*30,clay,8))+
    fade(shift,marker(876,156,287,rise(t,43,.45))+txt(866,166,'Bất kỳ cặp nào',49)+
      (highlight?group(869,273,portrait(-79,0,highlight[0],.68,L)+line(-26,0,26,0,R,5)+portrait(79,0,highlight[1],.68,'#ffddc9')):'')));
 const last=fade(end,
    txt(858,139,'23 người',50)+thin(858,185,'Mỗi cặp chỉ tính một lần',26)+
    fade(1-rise(t,52.18,.49),txt(853,333,'22',120,quiet)+(t>50.2?line(775,326,775+rise(t,50.2,.35)*162,326-rise(t,50.2,.35)*73,R,10):''))+
    fade(rise(t,52.72,.42),marker(844,310,250,rise(t,54.28),sun,34)+txt(841,329,String(Math.round(count)),128,green)+
    label(844,389,'CẶP',30)+thin(844,457,'23 × 22 ÷ 2',38)+ray(682,249,t,54.66,T,.59)+ray(1001,276,t,54.75,R,.54)));
 const guide=host(t,1067,[[29,'rest'],[30.4,'scan'],[31.75,'point'],[32.5,'watch'],[34.9,'high'],[35.9,'scan'],[36.89,'point'],[37.53,'think'],[39.5,'watch'],[40.83,'high'],[41.43,'startle'],[42.47,'watch'],[43.18,'point'],[44.26,'scan'],[45.52,'think'],[46.93,'watch'],[47.8,'yes'],[48.62,'rest']],{s:.53,y:562,dir:-1,blinks:[31.23,35.8,40.35,44.92,48.12],route:[29.08,30.42,1115,1043]});
 return graph(t,{relocate:move,spokes,links:count-22,highlight,first:29,portraits:1-rise(t,52.24,.66)})+
   first+mid+last+fade(1-end,guide);
}
export function pairs(t){
 const results=[['03/5','27/9'],['17/6','17/6'],['10/1','21/8']];
 return txt(600,107,'Mỗi cặp thêm một cơ hội',52)+
   rep(3,i=>{
     const j=[0,2,1][i],x=237+j*361,match=j===1,u=pop(t,56.29+i*.71,.47);
     return put(x,302,u,group(0,0,
      rect(-148,-123,296,287,27,match?L:W,match?green:B,4)+
      portrait(-64,-25,match?0:j*2+2,.74,W)+portrait(64,-25,match?1:j*2+3,.74,W)+
      label(-64,86,results[j][0],28)+label(64,86,results[j][1],28)+
      txt(0,86,match?'=':'≠',26,match?green:quiet)+
      (match?put(0,149,pop(t,59.15,.34),rect(-101,-25,202,50,25,T,'none')+label(0,8,'TRÙNG NGÀY',20,W)):''),
      1,match?0:(j?-3:3)));
   })+fade(rise(t,59.16),thin(600,546,'Ví dụ trong nhóm 23 người',25));
}
