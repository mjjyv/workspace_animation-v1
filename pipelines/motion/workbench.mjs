import {headArt} from '../../core/fallow/head.ts';
import {catalog,defaults,render,settings} from './stage.mjs';
const $=id=>document.getElementById(id),audio=new Audio();
audio.id="playerAudio";document.body.append(audio);
const config=Object.fromEntries(catalog.map(c=>[c.slug,{...defaults}]));
let curr=catalog[0],sec=0,playing=true,volume=false,last=performance.now(),lastDraw=-1;
const prefs=()=>config[curr.slug];
const values=[
 ['speed','Tốc độ',.5,1.5,.05,'×'],['entry','Vị trí xuất phát',-50,50,1,''],['head','Kích thước đầu',80,115,1,'%'],
 ['zoom','Cỡ cảnh',76,110,1,'%'],['dx','Dịch ngang',-165,165,1,''],['dy','Dịch dọc',-75,75,1,'']
];
$('logo').innerHTML=headArt();
for(const [k,label,min,max,step] of values){
 const block=document.createElement('div');block.className='param';
 block.innerHTML=`<label for="${k}">${label}<output id="${k}-value"></output></label><input id="${k}" type="range" min="${min}" max="${max}" step="${step}">`;
 $('params').append(block);
}
function draw(force=false){
 const frame=Math.min(359,Math.floor(sec*60+.00001));
 if(frame===lastDraw&&!force)return;
 lastDraw=frame;
 $('scene').innerHTML=render(curr.id,frame/60,prefs());
 $('clock').textContent=(frame/60).toFixed(2)+' / 6 s';
 $('time').value=frame;
}
function controls(){
 const o=prefs();
 for(const [k,,,,,suffix] of values){
   $(k).value=o[k];$(k+'-value').textContent=o[k]+suffix;
 }
 $('mirror').checked=o.mirror;$('sea').value=o.sea;$('accent').value=o.accent;
 $('status').textContent=o.zoom>100||Math.abs(o.dx)>60||Math.abs(o.dy)>40||Math.abs(o.entry)>25?
 'Kiểm tra mép khung khi thay vị trí hoặc phóng to.':'Mỗi cảnh có thiết lập riêng. MP4 gốc giữ nguyên.';
}
function sync(){
 audio.pause();
 audio.currentTime=Math.min(sec,5.98);
 audio.playbackRate=prefs().speed;
 if(playing&&volume)audio.play().catch(e=>{if(e.name!=='AbortError')$('status').textContent='Trình duyệt chưa phát được AAC. Hãy xem bản MP4 có tiếng.'});
 $('play').textContent=playing?'Ⅱ':'▶';
 $('mute').textContent=volume?'Tắt tiếng':'Bật tiếng';
 $('mute').setAttribute('aria-pressed',volume);
 last=performance.now();draw(true);
}
function select(i,start=0){
 curr=catalog[(i+12)%12];sec=start;
 $('num').textContent=curr.slug.slice(0,2)+' / 12';$('title').textContent=curr.name;$('note').textContent=curr.note;
 $('mp4').href='clips/'+curr.slug+'.mp4';
 document.querySelectorAll('.thumb').forEach((b,n)=>b.setAttribute('aria-pressed',n===curr.id-1));
 audio.src='data:audio/mp4;base64,'+SOUNDS[curr.id-1];controls();sync();
}
for(const item of catalog){
 const b=document.createElement('button');b.className='thumb';
 b.innerHTML='<div>'+render(item.id,item.poster,{},320).replaceAll('lens05','thumbLens05')+'</div><span><b>'+item.slug.slice(0,2)+'</b>'+item.name+'</span>';
 b.onclick=()=>{playing=true;select(item.id-1)};$('list').append(b);
}
for(const k of Object.keys(defaults))$(k).oninput=()=>{
 const el=$(k);prefs()[k]=el.type==='checkbox'?el.checked:el.type==='color'?el.value:+el.value;
 if(k==='speed')audio.playbackRate=prefs().speed;
 if(k==='entry'&&sec>1.6){sec=.1;playing=false;sync()}
 controls();draw(true);
};
$('time').oninput=()=>{playing=false;sec=+$('time').value/60;sync()};
$('mute').onclick=()=>{volume=!volume;sync()};
$('play').onclick=$('scene').onclick=()=>{if(!playing&&sec>=359/60)sec=0;playing=!playing;sync()};
$('reset').onclick=()=>{config[curr.slug]={...defaults};controls();sync()};
function move(delta){playing=false;sec=Math.max(0,Math.min(359,Math.floor(sec*60+.00001)+delta))/60;sync()}
$('left').onclick=()=>move(-1);$('right').onclick=()=>move(1);
function download(body,type,name){
 const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(new Blob([body],{type}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
}
$('svg').onclick=()=>download(render(curr.id,lastDraw/60,prefs()),'image/svg+xml',curr.slug+'-f'+lastDraw+'.svg');
$('save').onclick=()=>download(JSON.stringify(config,null,2),'application/json','fallow.json');
$('load').onclick=()=>$('file').click();
$('file').onchange=async()=>{
 try{
   const obj=JSON.parse(await $('file').files[0].text());
   if(!obj||!catalog.some(x=>obj[x.slug]))throw Error();
   for(const {slug} of catalog)config[slug]=settings(obj[slug]??{});
   controls();sync();$('status').textContent='Đã mở thiết lập cho 12 cảnh.';
 }catch{$('status').textContent='Không đọc được thiết lập. Hãy chọn tệp JSON đã lưu từ xưởng.'}
 $('file').value='';
};
document.addEventListener('keydown',e=>{
 if(['INPUT','SELECT'].includes(e.target.tagName))return;
 if(e.code==='Space'){e.preventDefault();$('play').click()}
 if(e.key==='ArrowRight')move(1);if(e.key==='ArrowLeft')move(-1);
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing){playing=false;sync()}});
function tick(now){
 if(playing){
   sec+=Math.max(0,now-last)/1000*prefs().speed;
   if(sec>=6){
     if($('loop').value==='once'){playing=false;sec=359/60;sync()}
     else if($('loop').value==='all')select(curr.id,sec%6);
     else {sec%=6;sync()}
   }
   draw();
 }
 last=now;requestAnimationFrame(tick);
}
select(0);requestAnimationFrame(tick);
