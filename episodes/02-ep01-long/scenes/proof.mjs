import {I,T,R,W,L,B,rep,group,path,line,rect,el,dot,txt,star,mix,fade,paper,sun,quiet,clay,green,rise,pop,put,label,thin,marker,ray,portrait,sky,host,clamp} from '../../../pipelines/director/art.mjs';
import {graph} from './explain.mjs';
import {atWord,probability,percent} from '../../../pipelines/director/timeline.mjs';
const p23=probability(23),p70=probability(70);
const full=atWord('bốn mươi chín'),flip=atWord('lật ngược'),more=atWord('bảy mươi người');
function ratio(x,y,n,u){
 return put(x,y,u,txt(0,-14,n,56)+line(-61,3,61,3,I,5)+txt(0,62,'365',56));
}
export function product(t){
 const finish=rise(t,69.45,.52),second=rise(t,67.61,.58);
 const switchTo=rise(t,flip,.66);
 const n=1+Math.min(22,Math.max(0,Math.floor((t-61.06)/.135)));
 const groupView=rep(23,i=>put(112+i*44.2,263,i===0?1:pop(t,61.06+.135*i,.24),portrait(0,0,i,.29,W)));
 const outline=rect(115,338,970,63,16,W,I,4),val=probability(n).distinct;
 const slide=rise(t,64.55,.56), next=rise(t,full-.58,.55);
 const first=group(-1200*slide,0,txt(600,116,'Nếu chưa ai trùng ngày sinh?',54)+groupView+outline+
    rect(123,346,954*val,47,10,T,'none')+thin(600,471,n+' người',31)+
    label(600,528,'Xác suất tất cả đều khác ngày sinh',28,green));
 const base=group(1200*(1-slide-next),0,txt(600,106,'Mỗi người bớt một lựa chọn',50)+
    group(389-247*second-142*finish,-34*finish,
      ratio(211,296,364,pop(t,64.94,.46))+thin(211,192,'Người thứ 2',25)+
      fade(rise(t,67.81),txt(350,311,'×',45,quiet))+
      ratio(486,296,363,pop(t,68.06,.47))+fade(rise(t,67.93),thin(486,192,'Người thứ 3',25))+
      fade(rise(t,69.18,.37),txt(733,311,'×   …   ×',45,quiet)+ratio(970,296,343,1)+thin(970,192,'Người thứ 23',25)))+
    fade(rise(t,65.16,.48),marker(600,465,275,1,sun,20)+thin(600,479,'Số ngày còn trống trong 365 ngày',30)));
 const x0=110,w=980,cut=w*p23.distinct,barY=316;
 const split=group(1200*(1-next),0,txt(600,109,switchTo<.5?'Tất cả đều khác ngày sinh':'Ít nhất một cặp trùng ngày sinh',49)+
    label(600,165,'23 NGƯỜI',24,quiet)+
    rect(x0,barY,w,74,10,L,I,4)+rect(x0+4,barY+4,cut-4,66,7,switchTo<.5?T:B,'none')+
    rect(x0+cut,barY+4,w-cut-4,66,7,switchTo<.5?'#e2e8e3':T,'none')+
    line(x0+cut,barY-10,x0+cut,barY+84,I,4)+
    txt(x0+cut/2,278,percent(p23.distinct),mix(90,60,switchTo),switchTo<.5?green:quiet)+
    fade(switchTo,marker(x0+(w+cut)/2,259,267,rise(t,74.3,.41))+txt(x0+(w+cut)/2,278,percent(p23.match),86,green))+
    thin(x0+cut/2,436,'Tất cả khác nhau',25,quiet)+thin(x0+(w+cut)/2,436,'Có người trùng nhau',25,quiet)+
    fade(rise(t,flip+.31,.31),txt(600,526,'100% − 49,3% = 50,7%',41))+
    fade(1-rise(t,flip,.31),thin(600,526,'Giả sử ngày sinh độc lập và phân bố đều trên 365 ngày.',24)));
 return first+base+split;
}
export function curve(t){
 const X=n=>117+921*(n-1)/69,Y=n=>479-306*probability(n).match;
 const n=23+Math.round(47*rise(t,more-.03,1.92));
 const d='M'+Array.from({length:n},(_,i)=>X(i+1)+' '+Y(i+1)).join('L');
 return txt(600,89,'Càng đông, càng dễ trùng',53)+
   rep(3,i=>line(117,479-i*153,1040,479-i*153,i?B:I,i?2:4,i?'stroke-dasharray="8 11"':'')+
      thin(65,488-i*153,String(i*50)+'%',21))+
   path(d+'L'+X(n)+' 479H117Z',L,'none')+path(d,'none',T,8)+
   line(X(23),Y(23),X(23),479,quiet,3,'stroke-dasharray="5 8"')+dot(X(23),Y(23),10,R,W,3)+
   label(X(23)-35,Y(23)-33,percent(p23.match),32)+thin(X(23),525,'23 người',27)+
   (n>23?line(X(n),Y(n),X(n),479,quiet,2,'stroke-dasharray="5 8"')+dot(X(n),Y(n),11,R,I,3):'')+
   fade(rise(t,78.93,.24),label(X(n),526,n+' người',27,green))+
   put(829,351,pop(t,80.16,.42),marker(0,20,274)+txt(0,32,percent(p70.match),89,green))+
   sky(1115,144,.73)+ray(X(70),Y(70),t,80.23,R,.87);
}
export function finale(t){
 const many=rise(t,85.93,1.42),finish=rise(t,87.19,.52);
 const a=rise(t,83.72,.68);
 const left=fade(1-rise(t,85.48,.47),txt(380,160,'Một đường thẳng',47)+
   line(217,340,217+331*a,340,T,8)+portrait(214,340,0,1.05,L)+put(549,340,pop(t,83.9,.46),portrait(0,0,1,1.05,'#ffddc9')));
 const right=fade(rise(t,85.68,.44),graph(t,{x:320,y:325,r:205,relocate:1,spokes:22*rise(t,85.68,.45),links:231*many,portraits:0})+
    fade(rise(t,85.9,.43),txt(728,225,'Mọi kết nối',49)+thin(728,290,'23 người  ·  253 cặp',28))+
    put(728,381,pop(t,87.03,.43),marker(0,18,279,finish)+txt(0,34,percent(p23.match),93,green))+
    fade(finish,thin(728,480,'Ít nhất một cặp trùng ngày sinh',23)));
 return left+right+sky(101,117)+sky(1028,118,.73)+
   host(t,0,[[82.65,'rest'],[83.49,'scan'],[84.11,'point'],[84.9,'think'],[85.61,'watch'],[86.14,'startle'],[86.85,'scan'],[87.27,'taDa'],[87.62,'bow'],[88.1,'taDa']],{s:.76,y:565,dir:-1,route:[82.78,84.05,1054,903],blinks:[83.84,85.25],...returnWalk(t)});
}
function returnWalk(t){
 return t<85.24?{}:{route:[85.24,86.72,903,1046]};
}
