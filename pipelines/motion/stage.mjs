import {scenes as a} from './act-a.mjs';
import {scenes as b} from './act-b.mjs';
import {scenes as c} from './act-c.mjs';
import {clamp,rect,P,T,R} from '../../core/svg-rig/art.mjs';
export const scenes={...a,...b,...c};
export const catalog=[
 ['desk','Một ý tưởng','Bước đến bàn, ngồi xuống và viết vào sổ.',4.45],
 ['orbit','Bạn đồng hành','Bật nhảy từ tiểu hành tinh, ngồi và dõi theo vệ tinh.',3.87],
 ['data','Con số khác biệt','Đi từ bên phải, dò cột thấp rồi khoanh số 51.',4.83],
 ['train','Chuyến tàu','Bước dọc sân ga và vẫy tay khi tàu lướt qua.',3.83],
 ['botany','Vị khách tí hon','Di chuyển kính lúp để tìm bọ rùa trên lá.',3.89],
 ['lever','Điểm tựa','Ấn xuống, thả tay và lùi lại quan sát cân bằng.',2.54],
 ['kitchen','Nước sôi rồi!','Cúi bật công tắc, ghé tai nghe rồi lùi khi hơi phả ra.',3.73],
 ['summit','Đường lên đỉnh','Chống gậy lên dốc, giơ tay khi gần lá cờ.',4.12],
 ['sound','Nhìn thấy âm thanh','Chạm loa, lắng nghe và so biên độ với tần số.',3.58],
 ['library','Cuốn sách màu cam','Kéo một cuốn ra khỏi kệ, lùi một bước rồi mở sách.',5.22],
 ['gravity','Chân trời sự kiện','Đáp xuống vành mô hình, theo dõi điểm sáng rơi vào trong.',3.78],
 ['rain','Cơn mưa bất chợt','Hứng giọt đầu tiên, bật ô rồi băng qua mưa.',4.52]
].map(([slug,name,note,poster],i)=>({id:i+1,slug:String(i+1).padStart(2,'0')+'-'+slug,name,note,poster}));
export const defaults={speed:1,entry:0,head:100,zoom:100,dx:0,dy:0,mirror:false,sea:T,accent:R};
export function settings(s={}){
 const opts={...defaults,...s};
 for(const [k,min,max] of [['speed',.5,1.5],['entry',-50,50],['head',80,115],['zoom',76,110],['dx',-165,165],['dy',-75,75]]){
   opts[k]=Number.isFinite(+opts[k])?clamp(+opts[k],min,max):defaults[k];
 }
 for(const k of ['sea','accent'])if(!/^#[0-9a-f]{6}$/i.test(opts[k]))opts[k]=defaults[k];
 opts.mirror=opts.mirror===true;
 return opts;
}
export function render(id,t,options={},width=1920){
 const o=settings(options), art=scenes[id](clamp(t,0,6),o.entry);
 // Reflect the entire interaction, then restore reading direction for labels.
 const body=art.replaceAll('<g data-part="head">',`<g data-part="head" transform="scale(${o.head/100})">`)
  .replaceAll(T,o.sea).replaceAll(R,o.accent)
  .replace(/<text x="([^"]+)"/g,(_,x)=>o.mirror?`<text transform="translate(${2*x} 0) scale(-1 1)" x="${x}"`:`<text x="${x}"`);
 const matrix=`translate(${600+o.dx} ${337.5+o.dy}) scale(${(o.mirror?-1:1)*o.zoom/100} ${o.zoom/100}) translate(-600 -337.5)`;
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${width*9/16}" viewBox="0 0 1200 675" font-family="Lato,sans-serif" stroke-linejoin="round" stroke-linecap="round">${rect(0,0,1200,675,0,P,'none')}<g transform="${matrix}">${body}</g></svg>`;
}
