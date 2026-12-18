import {clamp} from '../../core/fallow/motion.ts';
import styleSpec from '../../specs/style-spec.json' with {type:'json'};
export type Box={x:number;y:number;w:number;h:number};
export type Aspect='16:9'|'9:16';
export function canvasSize(aspect:Aspect='16:9'){
  const preset=styleSpec.render_spec.aspect_presets[aspect];
  return {width:preset.width,height:preset.height};
}
export function stageSpec(aspect:Aspect='16:9'){
  const {width:w,height:h}=canvasSize(aspect);
  const zone=styleSpec.safe_zones[aspect];
  const safeTop='safe_top_ratio' in zone?Math.round(h*zone.safe_top_ratio):zone.margin_px;
  const safeBottom='safe_bottom_ratio' in zone?Math.round(h*zone.safe_bottom_ratio):zone.margin_px;
  return {w,h,safeMargin:zone.margin_px,safeTop,safeBottom};
}
import type {Point} from '../../core/fallow/skeleton.ts';
export type {Point} from '../../core/fallow/skeleton.ts';
export {arm} from '../../core/fallow/skeleton.ts';
export type ChartSeriesItem={id:string;label:string;value:number;highlight?:boolean;color?:string};
export type ChartData={kind:string;title?:string;unit?:string;series:ChartSeriesItem[]};
export const center=(b:Box)=>({x:b.x+b.w/2,y:b.y+b.h/2});
const {host_scale_exponent:SCALE_EXP,host_scale_min:SCALE_MIN,host_scale_max:SCALE_MAX}=styleSpec.kinematics;
export const hostScale=(z:number)=>clamp(z**SCALE_EXP,SCALE_MIN,SCALE_MAX);
export const overlaps=(a:Box,b:Box,pad=styleSpec.safe_zones['16:9'].margin_px)=>a.x<b.x+b.w+pad && a.x+a.w+pad>b.x && a.y<b.y+b.h+pad && a.y+a.h+pad>b.y;
export const CHART_BOX={w:1080,h:680,left:110,right:1000,top:200,bottom:560};
export function canvasPage(b:Box,aspect:Aspect='16:9'){
  const {width,height}=canvasSize(aspect);
  return {
    px:Math.floor((b.x+b.w/2)/width)*width,
    py:Math.floor((b.y+b.h/2)/height)*height,
  };
}
export function bounds(b:Box, region?:number[]):Box {
  if(!region)return b;
  const [x,y,w,h]=region;
  return {x:b.x+b.w*x,y:b.y+b.h*y,w:b.w*w,h:b.h*h};
}
export function chartGeometry(chart:ChartData){
  const {w,h,left,right,top,bottom}=CHART_BOX;
  const plotW=right-left,plotH=bottom-top;
  const n=Math.max(1,chart.series.length);
  const slotW=plotW/n;
  const barW=Math.min(130,slotW*.56);
  const maxVal=Math.max(1,...chart.series.map(s=>s.value));
  const maxScale=maxVal*1.18;
  const bars=chart.series.map((s,i)=>{
    const barX=left+slotW*(i+.5)-barW/2;
    const barH=Math.max(8,(Math.max(0,s.value)/maxScale)*plotH);
    const barY=bottom-barH;
    return {
      ...s,
      x:barX,y:barY,w:barW,h:barH,
      norm:[barX/w,barY/h,barW/w,barH/h] as [number,number,number,number],
    };
  });
  let peak=bars[0],low=bars[0];
  for(const b of bars){
    if(b.value>peak.value)peak=b;
    if(b.value<low.value)low=b;
  }
  const regions:Record<string,number[]>={
    axis_origin:[(left-24)/w,(bottom-24)/h,48/w,48/h],
  };
  for(const b of bars)regions[b.id]=b.norm;
  if(peak)regions.peak_bar=peak.norm;
  if(low)regions.data_point_min=low.norm;
  return {bars,peakId:peak?.id,minId:low?.id,maxScale,regions};
}
type DimSpec={w:number;h:number;dx?:number;dy?:number};
const TYPE_DIMS:Record<string,DimSpec>={
  kinetic_text:{w:790,h:350},
  video:{w:1120,h:630,dx:420,dy:220},
  manim_alpha:{w:880,h:560,dx:520,dy:260},
  gif:{w:600,h:420,dx:410,dy:315},
};
const HERO_DIMS:Record<string,DimSpec>={
  image:{w:1220,h:750,dx:470,dy:165},
  react_table:{w:1220,h:540,dx:470,dy:280},
  chart:{w:1220,h:740,dx:470,dy:170},
  manim_alpha:{w:1120,h:700,dx:410,dy:185},
  video:{w:1120,h:630,dx:420,dy:220},
  gif:{w:600,h:420,dx:410,dy:315},
};
const VERTICAL_DIMS:Record<string,DimSpec>={
  kinetic_text:{w:920,h:340,dx:80,dy:420},
  image:{w:960,h:600,dx:60,dy:270},
  chart:{w:960,h:620,dx:60,dy:260},
  react_table:{w:960,h:480,dx:60,dy:320},
  video:{w:960,h:540,dx:60,dy:300},
  manim_alpha:{w:940,h:580,dx:70,dy:280},
  gif:{w:640,h:440,dx:220,dy:350},
};
export function place(pos:string,kind:boolean|string,layout:Record<string,Box>,size?:string,aspect:Aspect='16:9'):Box {
  const type=typeof kind==='boolean'?(kind?'kinetic_text':'image'):kind;
  if(aspect==='9:16'){
    const st=stageSpec('9:16');
    const maxW=st.w-2*st.safeMargin;
    const spec=VERTICAL_DIMS[type]??{w:960,h:600,dx:60,dy:270};
    const factor=size==='large'?1.04:size==='compact'?0.78:1;
    let w=Math.min(maxW,Math.round(spec.w*factor));
    let h=Math.min(820,Math.round(spec.h*factor));
    const defX=Math.round((st.w-w)/2);
    const defY=spec.dy!==undefined&&factor===1?spec.dy:Math.round(580-h/2);
    let x=defX,y=defY;
    if(pos==='left'||pos==='right'){
      w=Math.min(w,Math.floor((maxW-40)/2));
      x=pos==='left'?st.safeMargin:st.w-st.safeMargin-w;
    }else if(pos!=='center'){
      const canvas=/^(right_canvas|left_canvas)\(\s*(-?\d+)\s*,\s*(-?\d+)\s*\)$/.exec(pos);
      if(canvas){
        const dx=Number(canvas[2]),dy=Number(canvas[3]);
        const px=canvas[1]==='left_canvas'?(dx>0?-dx:dx):dx;
        return {x:px+defX,y:dy+defY,w,h};
      }
      const m=/^(right_of|left_of)\((\w+)\)$/.exec(pos);
      if(!m||!Object.hasOwn(layout,m[2]))throw Error('Vị trí không hợp lệ: '+pos);
      const ref=layout[m[2]];
      const sep=st.safeMargin;
      x=m[1]==='right_of'?ref.x+ref.w+sep:ref.x-w-sep;
      y=ref.y+(ref.h-h)/2;
    }
    return {x,y,w,h};
  }
  const baseSpec=TYPE_DIMS[type]??{w:1080,h:680};
  const spec=size==='hero'?(HERO_DIMS[type]??baseSpec):baseSpec;
  const factor=size==='large'?1.12:size==='compact'?0.78:1;
  const w=Math.round(spec.w*factor),h=Math.round(spec.h*factor);
  const defX=spec.dx!==undefined&&factor===1?spec.dx:Math.round(1050-w/2);
  const defY=spec.dy!==undefined&&factor===1?spec.dy:Math.round(520-h/2);
  let x=defX,y=defY;
  if(pos==='left'||pos==='right'){
    x=pos==='left'?130:1790-w;
  }else if(pos!=='center'){
    const canvas=/^(right_canvas|left_canvas)\(\s*(-?\d+)\s*,\s*(-?\d+)\s*\)$/.exec(pos);
    if(canvas){
      const dx=Number(canvas[2]),dy=Number(canvas[3]);
      const px=canvas[1]==='left_canvas'?(dx>0?-dx:dx):dx;
      return {x:px+defX,y:dy+defY,w,h};
    }
    const m=/^(right_of|left_of)\((\w+)\)$/.exec(pos);
    if(!m||!Object.hasOwn(layout,m[2]))throw Error('Vị trí không hợp lệ: '+pos);
    const ref=layout[m[2]];
    const sep=ref.w>=1100?40:90;
    x=m[1]==='right_of'?ref.x+ref.w+sep:ref.x-w-sep;
    y=ref.y+(ref.h-h)/2;
  }
  return {x,y,w,h};
}
export function safeAnchor(target:Box,others:Box[],sit=false,preferred='left',gap=63,scale=1,seatRatio=0.23,aspect:Aspect='16:9'):Point {
  const {px,py}=canvasPage(target,aspect);
  if(aspect==='9:16'){
    const st=stageSpec('9:16');
    const maxHostY=py+st.h-st.safeBottom;
    const hostY=maxHostY-38;
    const xs=preferred==='right'?[px+760,px+320,px+540]:[px+320,px+760,px+540];
    const options:Point[]=xs.map(x=>({x,y:hostY}));
    if(sit)options.unshift({x:target.x+target.w*seatRatio,y:target.y-30});
    for(const a of options){
      const seated=sit&&a.y===target.y-30;
      const body={x:a.x-112*scale,y:a.y-(seated?289:455)*scale,w:224*scale,h:(seated?289:455)*scale};
      if(body.x>=px+st.safeMargin&&body.x+body.w<=px+st.w-st.safeMargin&&body.y>=py+st.safeTop&&body.y+body.h<=maxHostY&&
        !others.some(o=>overlaps(body,o)))return a;
    }
    throw Error('Không còn điểm neo an toàn trên khung dọc 9:16.');
  }
  const side=112*scale+gap;
  const y=Math.min(py+890,target.y+target.h/2+256);
  const left={x:target.x-side,y};
  const right={x:target.x+target.w+side,y};
  const options=preferred==='right'?[right,left]:[left,right];
  if(!sit){
    const pageOthers=others.filter(o=>{const p=canvasPage(o);return p.px===px&&p.py===py;});
    if(pageOthers.length>1){
      const minX=Math.min(...pageOthers.map(o=>o.x));
      const maxX=Math.max(...pageOthers.map(o=>o.x+o.w));
      const cLeft={x:minX-side,y},cRight={x:maxX+side,y};
      options.push(...(preferred==='right'?[cRight,cLeft]:[cLeft,cRight]));
    }
  }
  if(sit)options.unshift({x:target.x+target.w*seatRatio,y:target.y-30});
  for (const a of options) {
    const seated=sit&&a.y===target.y-30;
    const body={x:a.x-112*scale,y:a.y-(seated?289:455)*scale,w:224*scale,h:(seated?289:455)*scale};
    if(body.x>=px+12&&body.x+body.w<=px+1908&&body.y>=py+12&&body.y+body.h<=py+1068 &&
      !others.some(o=>overlaps(body,o)))return a;
  }
  throw Error('Không còn điểm neo an toàn, hãy dọn bảng hoặc đổi vị trí.');
}
