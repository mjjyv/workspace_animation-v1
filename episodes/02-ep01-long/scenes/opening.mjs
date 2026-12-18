import {I,T,R,W,L,B,rep,group,path,line,rect,el,dot,txt,star,mix,fade,paper,sun,quiet,clay,green,rise,pop,put,label,thin,marker,ray,portrait,calendar,sky,host,scaleXY} from '../../../pipelines/director/art.mjs';
import {atWord,probability,percent} from '../../../pipelines/director/timeline.mjs';
const dateCue=atWord('trùng đúng'),guessCue=atWord('sáu phần trăm'),reject=atWord('sai'),show=atWord('năm mươi phẩy bảy'),toss=atWord('tung đồng xu');
const birthday=probability(23);
function cake(t){
 return el(0,53,81,10,B,'none')+rect(-61,-6,122,54,8,'#ffdbc5',I,4)+line(-60,28,60,28,R,9)+
   path('M-61 10Q-44 23 -29 8Q-12 23 2 8Q18 23 34 8Q51 22 61 8V-6Q61 -17 49 -17H-49Q-61 -17 -61 -6Z',W,I,4)+
   rect(-7,-57,14,40,3,T,I,4)+line(-5,-36,5,-44,W,3)+
   group(0,-62,path('M0 0Q-20 -5 2 -31Q20 -5 0 0Z',sun,I,3),1,7*Math.sin(t*8))+
   line(-74,50,75,50,I,6);
}
export function room(t){
 const compact=rise(t,1.18,.82),clear=rise(t,4.56,.53),come=rise(t,5.05,.72);
 const head=fade(1-rise(t,1.18,.34),txt(745,153,'Trùng sinh nhật?',76)+marker(745,176,367,1,T,9))+
   fade(rise(t,1.52,.32)*(1-rise(t,4.45,.28)),txt(744,135,t<2.53?'Một căn phòng':'23 người lạ',67)+
   marker(744,155,256,rise(t,2.51,.42)))+
   fade(rise(t,4.74,.32),txt(748,128,t<8.03?'Ít nhất một cặp?':'Xác suất bao nhiêu?',61));
 const grid=rep(23,i=>{
   const row=Math.floor(i/8),j=i%8;
   const x=765+(j-(row===2?3:3.5))*97,y=255+row*120;
   const u=pop(t,1.42+.046*i,.38),active=i===3||i===12;
   return fade(1-clear,put(x,y,u,portrait(0,0,i===3?0:i===12?1:i,.64,active&&t>4.55?sun:W)))+
     (active?fade(clear*(1-come),portrait(mix(x,i===3?548:935,clear),mix(y,470,clear),i===3?0:1,.64)): '');
 });
 const c=rep(2,i=>{
   const side=i?1:-1,s=(1-compact)*1.05+pop(t,5.04+i*.12,.55)*1.22;
   const x=744+side*(196+21*compact);
   return put(x,349-22*compact,s,calendar(i,t,dateCue-.19+i*.2),1,side*(7-5*compact))+
     ray(x+side*116,374,t,dateCue+.03+i*.2,R,.6);
 });
 const reveal=rise(t,dateCue+.24,.27);
 return sky(389,140)+fade(1-compact+clear,sky(1097,554,.76))+head+grid+c+
   put(744,398,(1-compact),cake(t),.9)+
   put(744,345,pop(t,5.68,.25)*(1-reveal),txt(0,24,'?',83,R))+
   put(744,345,pop(t,dateCue+.24),txt(0,25,'=',84,green))+
   fade(reveal,marker(744,559,258,rise(t,7.55,.38),sun,16)+label(744,570,'CÙNG NGÀY 17/6',25))+
   host(t,0,[[0,'rest'],[1.1,'watch'],[1.88,'scan'],[2.31,'high'],[2.63,'high'],[3.12,'point'],[3.85,'point'],[4.23,'think'],[4.64,'think'],[5.12,'watch'],[5.69,'scan'],[6.46,'scan'],[6.84,'lowPoint'],[7.14,'startle'],[7.55,'scan'],[7.94,'scan'],[8.35,'shrug'],[9.2,'shrug']],{s:.93,y:570,route:[.05,1.55,121,189],blinks:[1.73,4.1,6.25,8.03]});
}
function brain(){
 return path('M-18 29C-51 41 -79 11 -59 -17C-64 -48 -39 -62 -17 -55Q2 -79 24 -52Q60 -56 60 -21C88 -1 62 38 36 31L27 47H-5Z','#ffd6bf',I,5)+
   path('M-29 -38Q-10 -40 -5 -22Q23 -35 23 -15M-45 8Q-42 -13 -23 -6Q-3 -15 1 7M40 -39Q23 -38 29 -26M47 2Q24 -8 18 15','none',clay,5);
}
export function guess(t){
 const ink=rise(t,reject-.08,.24),u=rise(t,12.76,.65),pulse=rise(t,15.44,.48);
 const left=group(mix(482,241,u),307,
   put(0,-77,pop(t,10.8),txt(0,32,'23',102))+fade(rise(t,10.68,.28),thin(0,-151,'người',23))+
   line(-119,0,-119+238*rise(t,11.34,.38),0,I,7)+
   put(0,80,pop(t,11.79),txt(0,26,'365',86))+
   fade(rise(t,12.4),thin(0,153,'ngày',23)));
 const thought=fade(1-rise(t,10.35,.46),group(470,342,brain()+dot(95,43,8,W,I,4)+dot(115,64,5,W,I,3),1.76,-6));
 const result=put(625,323,pop(t,guessCue-.06,.34),
   marker(0,20,264,1,sun,42)+txt(0,49,'6%',157,I)+
   fade(pulse*(1-rise(t,17.6,.36)),thin(0,129,'Có vẻ hợp lý…',28)));
 return sky(92,487)+txt(451,108,'Bạn đoán bao nhiêu?',54)+thought+left+fade(u,txt(422,338,'≈',78,quiet))+result+
   (ink?line(489,381,489+ink*270,381-ink*119,clay,15):'')+
   put(622,476,pop(t,reject+.07,.25),rect(-123,-33,246,66,8,paper,clay,5)+label(0,10,'ĐOÁN SAI',32,clay),1,-5)+
   host(t,997,[[9.45,'think'],[10.25,'watch'],[10.98,'high'],[11.5,'high'],[12.04,'low'],[12.76,'low'],[13.27,'think'],[13.54,'think'],[14.04,'point'],[14.99,'point'],[15.6,'yes'],[16.09,'bow'],[16.36,'yes'],[16.98,'think'],[17.6,'think'],[18.14,'high'],[18.46,'scan'],[18.74,'lowPoint'],[19.12,'startle'],[19.56,'watch']],{s:.91,dir:-1,route:[9.53,10.92,1085,991],blinks:[10.68,13.26,16.85,18.3]});
}
export function answer(t){
 const u=rise(t,23.12,.62),f=rise(t,toss-.16,1.13),bounce=Math.sin(f*Math.PI);
 const coin=dot(0,4,83,'#d28740',I,5)+dot(0,-4,82,sun,I,5)+dot(0,-4,65,'none','#92591e',3)+star(0,-3,2.1,I)+star(28,-29,.52,W);
 const col=green,x=mix(473,353,u),value=percent(birthday.match);
 return sky(116,189)+sky(825,507)+
   fade(1-u,txt(473,130,'Ít nhất một cặp trùng ngày sinh',46))+
   fade(u,label(353,148,'23 NGƯỜI',30,col)+thin(353,450,'Có ít nhất một cặp trùng ngày sinh',25))+
   put(x,302,1-rise(t,show-.29,.29),txt(0,67,'?',203,clay))+
   put(x,304,pop(t,show-.06,.43),marker(0,43,492,rise(t,show+.66,.52),sun,38)+txt(0,67,value,163,col),1-u*.18)+
   (t>show?ray(x-273,243,t,show+.12,T,.71)+ray(x+274,263,t,show+.19,R,.57):'')+
   fade(u,txt(603,324,'>',70)+label(751,148,'ĐỒNG XU',27,quiet)+
   scaleXY(751,292-88*bounce,.77*Math.max(.06,Math.abs(Math.cos(3*Math.PI*f))),.77,group(0,0,coin,1,18*f))+
   txt(751,407,'50%',46)+thin(751,450,'Ra mặt ngửa',23))+
   fade(rise(t,21.84,.3)*(1-u),thin(472,482,'Giả sử 365 ngày sinh có cơ hội như nhau, độc lập.',23))+
   host(t,1016,[[19.75,'watch'],[20.73,'think'],[21.06,'point'],[21.4,'startle'],[21.97,'taDa'],[22.63,'taDa'],[23.02,'yes'],[23.34,'rest'],[23.93,'watch'],[24.48,'high'],[25.01,'scan'],[25.53,'yes']],{dir:-1,s:.85,blinks:[20.3,22.89]});
}
