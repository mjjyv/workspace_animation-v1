import {headArt} from '../core/fallow/head.ts';
import {writeFileSync as write,mkdirSync,readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
mkdirSync('gallery',{recursive:true});
import {I,T,R,P,W,L,B,G,D,rep,group,path,line,rect,el,dot,txt,dash,ground,star,steam,leaf,cloud,book} from '../core/svg-rig/art.mjs';
function actor(x,y,s,pose='point',angle=0,flip=false){
 const sit=pose==='sit'||pose==='write',walk=pose==='walk',lift=pose==='hold';
 const legs=sit?[[[85,-154],[101,-40]],[[40,-135],[20,-25]]]:walk?[[[-40,-85],[-115,-52]],[[79,-130],[107,-13]]]:[[[-21,-84],[-48,-13]],[[24,-88],[52,-13]]];
 const hands={point:[[-65,-240,-56,-174],[96,-266,172,-324]],write:[[-53,-230,30,-213],[90,-235,171,-248]],sit:[[-61,-214,-90,-159],[72,-229,100,-158]],think:[[-60,-232,40,-220],[97,-246,70,-344]],wave:[[-68,-242,-50,-162],[92,-310,106,-396]],walk:[[-77,-256,-116,-194],[85,-225,140,-275]],hold:[[-54,-353,-72,-431],[76,-356,90,-430]],pull:[[-61,-247,4,-210],[80,-285,161,-252]],lean:[[-45,-228,-14,-174],[126,-291,180,-355]]}[pose];
 const tilt=walk?20:pose==='lean'?45:pose==='write'?17:pose==='pull'?-17:0;
 const limb=([a,b,c,d])=>path(`M${tilt} -290 L${a} ${b} L${c} ${d}`,'none',I,17)+dot(c,d,11,W,I,6);
 const body=legs.map(([[kx,ky],[fx,fy]])=>path(`M0 -158 L${kx} ${ky} L${fx} ${fy}`,'none',I,19)+group(fx,fy,path('M-14 12Q-17 -10 0 -12L30 -4Q41 0 37 12Z',R,I,6),1,walk&&fx<0?29:0)).join('')+
 limb(hands[0])+path(`M0 -157Q${tilt-7} -220 ${tilt} -295l5 -63`,'none',I,24)+
 group(tilt,-290,path('M-14 -4 Q-49 18 -104 0L-96 23L-107 42Q-34 52 8 15Z',T,I,5)+rect(-20,-9,46,23,9,T,I,5),1,walk?16:0)+
 `<g transform="translate(${tilt+7} -369) rotate(${angle})"><g id="head">${headArt(1,angle/20,pose==='think'?1:0)}</g></g>`+limb(hands[1]);
 return `<g id="host" transform="translate(${x} ${y}) scale(${flip?-s:s} ${s})">${body}</g>`;
}
const svg=(s,w=1920,h=1080)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 1200 675" style="font-family:Lato,sans-serif" stroke-linejoin="round" stroke-linecap="round">${rect(0,0,1200,675,0,P,'none')}${s}</svg>`;
const list=[];
function scene(id,name,shot,note,art){
 const number=String(list.length+1).padStart(2,'0'),slug=number+'-'+id,body=svg(art);
 list.push({number,slug,name,shot,note,body});write('gallery/'+slug+'.svg',body);
}
scene('desk','Góc làm việc','Trung cảnh · góc nghiêng','Mắt đi trước đầu bút. Cho tay viết đúng từ khoá, giữ cốc và đèn đứng yên.',
 rect(617,84,315,243,30,L,G,4)+dot(865,150,39,R)+cloud(738,181,.77)+line(778,85,778,326,W,13)+line(616,226,929,226,W,13)+
 ground(106,586,979)+rect(242,460,202,25,12,T)+line(269,483,247,585)+line(414,483,435,585)+
 actor(351,600,.88,'write',13)+rect(418,388,601,25,8,'#b5d6d1')+line(460,413,446,584,I,15)+line(974,414,989,584,I,15)+
 path('M426 386L528 375L605 385L704 373L735 388Z',W,I,4)+line(485,368,524,385,R,9)+dot(502,382,9,W,I,4)+
 path('M897 383L945 256L845 167','none',I,12)+dot(945,256,13,W,I)+path('M860 155Q788 117 756 211L856 243Q886 194 860 155Z',T)+line(766,215,846,240,R,8)+
 rect(848,373,109,14,7,I)+rect(739,317,61,68,10,W)+path('M802 326q49 0 25 32q-8 12 -25 10')+line(754,335,754,353,R,5)+
 book(114,549,145,36,R)+book(129,511,160,35,T));
const orbit=group(597,350,el(0,0,496,178,'none',D,4,dash)+el(0,0,406,115,'none',B,3),1,-15);
scene('orbit','Quỹ đạo','Toàn cảnh · ngồi trên hành tinh','Chân đung đưa chậm. Một vệ tinh chạy qua sau lưng, giữ nguyên tỉ lệ biểu tượng trên đầu.',
 orbit+dot(650,383,190,T,I,6)+path('M471 332 Q516 223 583 237T673 328 Q699 383 616 411Q581 436 594 491Q547 494 537 432L497 406Z',B,'none')+
 path('M825 399Q780 362 742 415 Q726 439 735 457Q776 514 686 562Q806 537 825 399Z',L,'none')+
 path('M167 524 Q294 616 700 454Q933 370 1060 238','none',W,15)+path('M167 524 Q294 616 700 454Q933 370 1060 238','none',I,4)+
 actor(607,291,.55,'sit',-11)+dot(1003,193,57,R,I,5)+dot(986,175,14,'#f7b19c')+dot(1021,209,9,'#f7b19c')+star(229,192,1.1)+star(898,406,.78,T)+star(397,93,.66,T)+star(351,357,.62));
const bar=(x,h,c,label)=>rect(x,553-h,98,h,11,c,I,4)+txt(x+49,529-h,label,32);
scene('data','Một con số khác biệt','Trực diện · giải thích dữ liệu','Ngừng một nhịp ở cột thấp rồi khoanh giá trị cao. Không đặt thân nhân vật lên trục.',
 ground(145,554,915)+actor(312,552,.92,'point',-9)+line(471,254,755,185,I,4)+dot(755,185,7,R)+
 rep(4,i=>line(481,461-95*i,1054,461-95*i,G,3,dash))+bar(506,119,L,'18')+bar(649,211,B,'32')+bar(792,336,T,'51')+bar(935,164,L,'25')+
 path('M786 187C784 140 897 135 903 172S808 221 786 190Q772 152 875 147','none',R,6)+star(942,119,.65));
const wheel=(x,y)=>dot(x,y,30,I)+dot(x,y,14,W)+dot(x,y,6,T);
scene('train','Sân ga và vận tốc','Toàn ngang · chuyển động tương đối','Bám máy theo đoàn tàu, cho cột mốc đi ngược chiều. Người dẫn vẫy tay từ sân ga.',
 cloud(411,149,.89)+cloud(795,201,.62)+rep(6,i=>line(88+i*197,451,88+i*197,532,G,8))+
 line(65,508,1138,508,I,7)+line(65,521,1138,521,D,4)+rep(4,i=>line(80+i*32,320+35*i,311-i*6,320+35*i,T,4))+
 group(305,254,rect(0,0,715,213,42,W)+path('M0 152H712V182Q710 212 675 212H43Q0 211 0 172Z',T)+
 rect(32,28,108,168,17,L)+rect(54,50,63,68,9,T)+rep(4,i=>rect(173+i*110,37,84,76,13,L))+
 path('M602 0H703Q742 0 772 48L847 149Q872 199 807 210L604 212Z',W)+path('M674 38H757L817 118H675Z',T)+
 line(619,157,820,157,R,13)+wheel(65,220)+wheel(524,220)+wheel(737,220))+
 actor(225,561,.7,'wave',-6)+ground(72,562,1080)+group(974,169,dot(0,0,63,W,I,6)+rep(12,i=>group(0,0,line(0,-52,0,-44,I,3),1,i*30))+path('M-25 -21L0 0L29 -15','none',R,6)));
const plant=path('M728 520Q672 349 726 155','none',T,10)+leaf(717,214,1.12,-34)+leaf(704,286,1.41,63)+leaf(698,365,1.51,-56)+leaf(710,445,1.56,58)+leaf(714,194,.85,34);
scene('botany','Quan sát chiếc lá','Cận cảnh · kính lúp','Ống kính lướt qua gân lá. Giữ một vùng nổi bật và đưa lời giải thích ra ngoài lá.',
 el(734,572,280,19,G,'none')+plant+path('M576 459H874L829 576H622Z',R)+rect(558,438,334,33,11,W)+
 actor(286,575,1.05,'point',-8)+line(456,239,541,187,I,18)+dot(593,171,104,W,I,9)+dot(593,171,92,L,'none')+
 group(608,245,leaf(0,0,1.31,-13)+path('M-33 -97l-33 -12M-26 -77L-6 -109M-21 -51L-46 -68','none',W,4))+
 path('M523 142q9 -27 39 -36','none',W,6)+star(926,268,.9)+star(983,228,.45,T));
scene('lever','Đòn bẩy','Toàn cảnh · điểm tựa','Người dẫn dùng sức kéo đầu đòn. Hai đầu đổi độ cao đối xứng quanh đúng điểm tựa.',
 ground(123,565,958)+actor(257,561,.85,'pull',8)+path('M557 563L637 395L718 563Z',L)+
 group(637,395,rect(-352,-17,750,34,12,T)+rect(180,-199,181,180,15,W)+
 path('M180 -147h180M247 -199v71l22 -17 22 17v-71',B,I,4)+txt(270,-58,'2 kg',36)+
 dot(-282,-70,52,R,I,5)+txt(-282,-59,'1',38,W),1,8)+dot(637,395,19,W,I,5)+
 path('M402 248Q367 206 391 139M358 163l33 -24 16 40M1059 125q25 67 0 126m-20 -35 19 38 34 -24','none',R,7));
scene('kitchen','Bếp và nhiệt độ','Cận cảnh · thí nghiệm','Dùng hơi nước chỉ chiều chuyển động. Nhân vật nép ra sau khi nắp ấm rung.',
 ground(119,566,960)+rect(450,518,582,46,14,L)+dot(951,540,11,R,I,4)+
 path('M849 307Q1052 200 1021 404Q1002 475 888 469','none',I,32)+
 path('M645 368L500 271L461 286Q537 355 579 470L629 438Z',T)+
 path('M595 500Q554 361 677 256H849Q941 353 907 501Q778 530 595 500Z',T)+
 path('M639 418Q632 369 671 326','none',L,11)+rect(646,226,225,34,17,W)+dot(757,207,19,I)+
 steam(461,239)+rep(3,i=>path(`M${696+55*i} 475q-20 -17 0 -40t0 -35`,'none',W,6))+
 actor(285,562,.98,'think',-12)+star(916,172,.76));
const mountain=(x,y,s,c)=>group(x,y,path('M-310 0L-142 -216L-117 -204L-5 -432L155 -210L174 -222L317 0Z',c,I,4)+path('M-99 -242L-5 -432L109 -274L48 -296L19 -242L-19 -299L-52 -266Z',W,I,4),s);
scene('summit','Khảo sát địa hình','Viễn cảnh · đường đi','Giảm kích thước người dẫn, cho bước chân bám sườn dốc. Máy bám theo đường lên đỉnh.',
 dot(871,155,83,'#f6d7ce')+cloud(386,170,.92)+mountain(842,545,.82,L)+mountain(587,549,1.05,B)+
 path('M68 583Q400 438 722 505T1140 550L1140 587Z',P,'none')+
 path('M68 583Q400 438 722 505T1140 550','none',I,6)+
 path('M404 491 Q538 446 489 386T541 301Q669 291 588 200L582 98','none',R,7,dash)+
 line(582,96,582,28,I,5)+path('M583 26l78 15 -78 21Z',R,I,4)+
 actor(285,512,.55,'walk',-18)+line(365,363,395,498,I,5)+cloud(981,296,.59));
const soundWave=(x,y,n)=>rep(n,i=>{const a=10+79*Math.sin(i*.28)**2*(.28+.72*Math.sin(i*.086)**2);return line(x+12*i,y-a,x+12*i,y+a,i%9===0?R:T,6)});
scene('sound','Sóng âm','Trung cảnh · trục thời gian','Chạm nút loa đúng phách. Đọc biên độ lớn trước, sau đó mới đổi tần số.',
 ground(125,550,927)+rect(445,199,192,349,26,I)+rect(457,211,167,323,21,W)+dot(541,286,40,T,I)+dot(541,286,14,I)+
 dot(541,430,70,L,I)+dot(541,430,47,T,I)+dot(541,430,19,W,I)+
 path('M658 265q19 22 0 43 M678 239q43 46 0 94','none',R,6)+
 soundWave(715,361,31)+actor(281,550,.94,'point',-4)+txt(893,202,'Biên độ',40)+path('M887 229l0 48m-14 -16 14 16 14 -16','none',I,4));
const shelf=(x,y,n)=>group(x,y,rep(n,i=>{
 const h=[123,138,101,128][i%4],c=[T,L,W,R][i%4];
 return rect(12+42*i,-h,38,h,5,c,I,4)+line(20+i*42,-h+24,42+i*42,-h+24,I,3)+line(20+i*42,-19,42+i*42,-19,I,3);
})+rect(-9,0,n*42+60,17,4,W,I,4));
scene('library','Thư viện tri thức','Trung cảnh · chọn nguồn','Đặt đầu người dẫn sát mép sách. Chỉ kéo một cuốn ra, phần còn lại giữ nguyên.',
 ground(75,581,1042)+rect(516,94,518,474,16,L)+shelf(526,261,11)+shelf(526,414,11)+shelf(526,563,11)+
 actor(294,582,.89,'pull',-6)+group(428,325,rect(-12,-60,118,157,8,R,I,5)+line(6,-57,6,93,I,4)+rect(23,-32,62,46,3,W,I,3)+line(32,-12,74,-12,I,3),1,-12)+star(439,189,.83)+star(405,225,.43,T));
scene('gravity','Chân trời sự kiện','Toàn cảnh · mô hình khái niệm','Vẽ nét quỹ đạo trước rồi đặt nhân vật lên đường cong. Đây là minh hoạ định tính.',
 rep(6,i=>el(721,352,218+i*37,197+i*12,'none',i%2?G:B,2.3))+
 group(721,357,el(0,0,397,90,'none',T,12)+el(0,0,377,71,'none',B,4),1,-16)+
 dot(721,357,174,I)+dot(721,357,164,I,W,3)+
 path('M342 447C381 584 1119 302 1100 230','none',W,34)+path('M342 447C381 584 1119 302 1100 230','none',R,13)+
 actor(697,271,.52,'sit',7).replaceAll('stroke="#213242" stroke-width="19"','stroke="#dcedea" stroke-width="19"')+dot(982,182,27,T,I)+star(198,192,1.12)+star(300,392,.7,T)+star(956,554,.67)+star(1047,408,.44,T));
scene('rain','Dự báo mưa','Toàn cảnh · hành động','Cho vài giọt rơi khỏi mép ô. Cánh tay đi lên trước khi chiếc ô bung ra.',
 el(644,587,395,28,L,'none')+el(357,561,116,14,B,'none')+el(946,542,118,15,L,'none')+
 cloud(290,156,1.36)+cloud(944,211,1.42)+cloud(761,97,.6)+
 rep(48,i=>{const x=118+((i*1237+i*i*59)%960),y=192+((i*103+i*i*37)%340);return x>319&&x<856?'':line(x,y,x-7,y+18,i%3?T:B,4)})+
 actor(533,579,.81,'wave',-14)+path('M620 103V297Q620 341 586 318','none',I,8)+
 path('M350 199Q395 66 620 68Q845 68 890 199Q809 169 747 205Q624 162 495 205Q430 169 350 199Z',R)+
 path('M495 202Q521 84 620 68Q722 81 747 202Q622 161 495 202Z',W)+line(620,46,620,66,I,8)+
 path('M812 554q24 -20 43 0M857 555l23 -24M769 556l-16 -13','none',T,5));
const variants=Object.fromEntries(['seal','mime','paper'].map(v=>[v,headArt(1,0,0,v)]));
const sheet=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 440" width="1200" height="440"><rect width="1200" height="440" fill="${P}"/>${Object.entries(variants).map(([v,art],i)=>group(210+390*i,188,group(0,0,art,1.9)+`<text x="0" y="195" font-family="Lato" font-weight="bold" font-size="24" text-anchor="middle" fill="${I}">${['A   /   Biểu tượng','B   /   Người dẫn','C   /   Nét mực'][i]}</text>`)).join('')}</svg>`;
write('gallery/heads.svg',sheet);
for(const k of ['heads',...list.map(x=>x.slug)]){
 const name='gallery/'+k;
 execFileSync('gdk-pixbuf-thumbnailer',['-s',k==='heads'?'1200':'1920',name+'.svg',name+'.png'],{stdio:'inherit'});
}
execFileSync('montage',[...list.map(x=>'gallery/'+x.slug+'.png'),'-tile','3x4','-geometry','560x315+6+6','-background','#d7e1e0','gallery/overview.png'],{stdio:'inherit'});
write('gallery/index.html',readFileSync('scripts/gallery.html','utf8').replace('/*SCENES*/',JSON.stringify(list)).replace('/*HEADS*/',JSON.stringify(variants)));
