import {readFileSync} from 'node:fs';
import {world} from '../core/fallow/skeleton.ts';
import {view} from '../pipelines/remotion/pose.ts';
import {overlaps,bounds,chartGeometry,CHART_BOX} from '../pipelines/remotion/layout.ts';

export const styleSpec=JSON.parse(readFileSync(new URL('../specs/style-spec.json',import.meta.url),'utf8'));

export function risks(box,v,dims={width:1920,height:1080}){
  const isVertical=dims.height>dims.width;
  const zone=styleSpec.safe_zones[isVertical?'9:16':'16:9'];
  const edgePad=zone.margin_px;
  const origin={...v.feet,dir:v.dir,scale:v.scale};
  const [head,shoulder,hip]=[v.head,v.shoulder,v.hip].map(p=>world(p,origin));
  const r=75*v.scale,p=32*v.scale;
  const skull={x:head.x-r,y:head.y-r,w:2*r,h:2*r};
  const torso={x:Math.min(shoulder.x,hip.x)-p,y:Math.min(shoulder.y,hip.y)-p,
    w:Math.abs(shoulder.x-hip.x)+2*p,h:Math.abs(shoulder.y-hip.y)+2*p};
  const margin=edgePad/v.zoom;
  const x=(box.x-v.cam.x)*v.zoom+dims.width/2,y=(box.y-v.cam.y)*v.zoom+dims.height/2;
  const right=x+box.w*v.zoom,bottom=y+box.h*v.zoom;
  if(right<=0||bottom<=0||x>=dims.width||y>=dims.height)return [];
  const maxBottom=isVertical?dims.height*(1-zone.safe_bottom_ratio):dims.height-edgePad;
  const result=[];
  if(x<edgePad||y<edgePad||right>dims.width-edgePad||bottom>maxBottom)result.push('crop');
  if(overlaps(box,skull,margin)||overlaps(box,torso,margin))result.push('host');
  return result;
}

// Conservative text bounds in the same coordinate space as the plate.
// A seated host may overlap the empty space above a bar without covering its value.
export function textAreas(obj,b,text=obj.source){
  if(obj.type==='kinetic_text'){
    const n=Math.max(1,[...text].length);
    const font=Math.min(237,b.h*.65,b.w*1.38/n);
    const w=n*font*.62,h=font*1.2;
    return [{x:b.x+(b.w-w)/2,y:b.y+(b.h-h)/2,w,h}];
  }
  if(obj.type==='react_table'&&obj.rows){
    return obj.rows.flatMap((row,i)=>row.map((cell,j)=>{
      const area=bounds(b,[j/row.length,i/obj.rows.length,1/row.length,1/obj.rows.length]);
      const w=Math.min(area.w,Math.max(24,String(cell).length*20));
      return {x:area.x+(j?(area.w-w)/2:Math.min(38,area.w-w)),y:area.y+area.h/2-18,w,h:36};
    }));
  }
  if(obj.type==='chart'&&obj.chart){
    const {w,h,bottom}=CHART_BOX;
    const row=(x,y,width,height)=>bounds(b,[(x-width/2)/w,(y-height/2)/h,width/w,height/h]);
    const areas=[row(60,380,90,390)];
    if(obj.chart.title)areas.push(row(w/2,64,Math.min(w,obj.chart.title.length*18),42));
    if(obj.chart.unit)areas.push(row(w-107,61,94,46));
    for(const bar of chartGeometry(obj.chart).bars){
      const x=bar.x+bar.w/2;
      const y=bar.y+(bar.h>=130?Math.min(bar.h*.54,115):bar.h>=56?bar.h*.58:-14);
      areas.push(row(x,y,(String(bar.value).length+(obj.chart.unit?.length??0)+1)*15,30),
        row(x,bottom+34,bar.label.length*15,30));
    }
    return areas;
  }
  return [b];
}

const SEVERITY_RANK={INFO:0,WARN:1,ERROR:2};

export function hostCollision(box,v){
  const origin={...v.feet,dir:v.dir,scale:v.scale};
  const [head,shoulder,hip]=[v.head,v.shoulder,v.hip].map(p=>world(p,origin));
  const r=75*v.scale,p=32*v.scale;
  const skull={x:head.x-r,y:head.y-r,w:2*r,h:2*r};
  const torso={x:Math.min(shoulder.x,hip.x)-p,y:Math.min(shoulder.y,hip.y)-p,
    w:Math.abs(shoulder.x-hip.x)+2*p,h:Math.abs(shoulder.y-hip.y)+2*p};
  return overlaps(box,skull,0)||overlaps(box,torso,0);
}

export function restingBatonCollision(box,v){
  if(!v.front?.hand||!v.tip)return false;
  const origin={...v.feet,dir:v.dir,scale:v.scale};
  const a=world(v.front.hand,origin),b=world(v.tip,origin);
  for(let i=0;i<=6;i++){
    const u=i/6;
    const x=a.x+(b.x-a.x)*u,y=a.y+(b.y-a.y)*u;
    if(x>=box.x&&x<=box.x+box.w&&y>=box.y&&y<=box.y+box.h)return true;
  }
  return false;
}

export function inspect(t){
  if(t.meta.staging==='birthday')return {checkedFrames:0,skipped:'Cảnh birthday dùng hình học riêng',warnings:[]};
  const warnings=[],last=new Map();
  const areas=new Map();
  const camMoves=t.events.filter(e=>e.kind==='CAM');
  const sitJumps=t.events.filter(e=>e.kind==='ACT'&&e.name==='sit_on');
  const pointingActs=t.events.filter(e=>e.kind==='ACT'&&['point_to','underline_highlight','circle_highlight','press_play','pause_frame'].includes(e.name));
  void pointingActs;
  for(const e of t.events.filter(e=>e.kind==='OBJ')){
    const obj=t.objects[e.name];
    if(['kinetic_text','react_table','chart'].includes(obj.type))areas.set(e,textAreas(obj,e.box,e.text));
  }
  function warn(code,id,f,severity,reason){
    const key=code+'/'+id,prev=last.get(key);
    if(prev?.end===f-1){
      prev.end=f;
      if(SEVERITY_RANK[severity]>SEVERITY_RANK[prev.severity]){
        prev.severity=severity;
        prev.reason=reason;
      }
      return;
    }
    const item={code,id,start:f,end:f,severity,reason};
    last.set(key,item);warnings.push(item);
  }
  const isVertical=t.height>t.width;
  const dims={width:t.width||1920,height:t.height||1080};
  const zone=styleSpec.safe_zones[isVertical?'9:16':'16:9'];
  for(let f=0;f<t.totalFrames;f++){
    const v=view(t,f);
    if(v.clear>0)continue;
    const activeCam=camMoves.find(e=>e.start<=f&&f<e.end);
    const camMoving=Boolean(activeCam);
    const sitJumping=sitJumps.some(e=>e.start<=f&&f<e.end);
    let area=0;
    for(const e of v.layers){
      const b=e.box;
      const width=Math.min(b.x+b.w,v.cam.x+(dims.width/2)/v.zoom)-Math.max(b.x,v.cam.x-(dims.width/2)/v.zoom);
      const height=Math.min(b.y+b.h,v.cam.y+(dims.height/2)/v.zoom)-Math.max(b.y,v.cam.y-(dims.height/2)/v.zoom);
      if(width<=0||height<=0)continue;
      area+=width*height*v.zoom**2;
      const type=t.objects[e.name].type;
      if(!['kinetic_text','chart','react_table'].includes(type))continue;
      const rects=areas.get(e);
      const issues=new Set(rects.flatMap(rect=>risks(rect,v,dims)));
      if(rects.length>1&&rects.some(a=>a.x+a.w<=v.cam.x-(dims.width/2)/v.zoom||a.x>=v.cam.x+(dims.width/2)/v.zoom||
        a.y+a.h<=v.cam.y-(dims.height/2)/v.zoom||a.y>=v.cam.y+(dims.height/2)/v.zoom))issues.add('crop');
      if(v.layers.some(layer=>layer.behind))issues.delete('host');
      for(const code of issues){
        if(code==='crop'){
          warn(code,e.name,f,camMoving?'INFO':'ERROR',camMoving?'camera_transition':'held_crop');
        } else if(code==='host'){
          if(camMoving)warn(code,e.name,f,'INFO','camera_transition');
          else if(sitJumping)warn(code,e.name,f,'INFO','sit_jump_transition');
          else {
            const directHit=rects.some(rect=>hostCollision(rect,v));
            warn(code,e.name,f,directHit?'ERROR':'WARN',directHit?'held_host_overlap':'tight_host_margin');
          }
        }
      }
      if(type==='kinetic_text'&&b.w*1.38*v.zoom/[...e.text].length<zone.min_text_px)warn('small',e.name,f,'ERROR','small_text');
    }
    if(area+(224*450)*(v.scale*v.zoom)**2>zone.max_canvas_occupancy*dims.width*dims.height){
      const zoomIntent=v.zoom>=1.25||(activeCam?.name==='zoom_in'&&(activeCam.zoom??1)>=1.25)||(camMoving&&v.zoom>1.01);
      const closeZoom=v.zoom>=2||(activeCam?.name==='zoom_in'&&(activeCam.zoom??1)>=2);
      warn('space','canvas',f,zoomIntent?'INFO':'ERROR',closeZoom?'intentional_close_zoom':zoomIntent?'intentional_zoom':'low_whitespace');
    }
  }
  return {checkedFrames:t.totalFrames,warnings};
}

export function auditBaton(t){
  if(t.meta.staging==='birthday')return [];
  const warnings=[],last=new Map();
  const areas=new Map();
  const activeMoves=t.events.filter(e=>e.kind==='CAM'||e.kind==='ACT');
  for(const e of t.events.filter(e=>e.kind==='OBJ')){
    const obj=t.objects[e.name];
    if(['kinetic_text','react_table','chart'].includes(obj.type))areas.set(e,textAreas(obj,e.box,e.text));
  }
  function warn(id,f){
    const prev=last.get(id);
    if(prev?.end===f-1){prev.end=f;return;}
    const item={code:'baton',id,start:f,end:f,severity:'WARN',reason:'resting_baton_overlap'};
    last.set(id,item);warnings.push(item);
  }
  for(let f=0;f<t.totalFrames;f++){
    if(activeMoves.some(a=>a.start-8<=f&&f<=a.end+12))continue;
    const v=view(t,f);
    if(v.clear>0||v.layers.some(layer=>layer.behind))continue;
    for(const e of v.layers){
      const rects=areas.get(e);
      if(rects&&rects.some(rect=>restingBatonCollision(rect,v)))warn(e.name,f);
    }
  }
  return warnings;
}

export function auditPacing(t){
  const fps=t.fps||styleSpec.render_spec.fps;
  const totalFrames=t.totalFrames;
  const limits=styleSpec.pacing_limits;
  const maxStaticFrames=Math.round(limits.max_static_sec*fps);
  const hookWindowFrames=Math.round(limits.hook_window_sec*fps);
  const visual=t.events
    .filter(e=>['OBJ','ACT','CAM'].includes(e.kind))
    .sort((a,b)=>a.start-b.start||a.end-b.end);

  const merged=[];
  for(const e of visual){
    const s=Math.max(0,e.start),end=Math.min(totalFrames,Math.max(e.end,e.start+1));
    if(!merged.length||s>merged.at(-1)[1])merged.push([s,end]);
    else merged.at(-1)[1]=Math.max(merged.at(-1)[1],end);
  }

  const gaps=[];
  let cursor=0;
  for(const [s,end] of merged){
    if(s>cursor)gaps.push({start:cursor,end:s-1,frames:s-cursor});
    cursor=Math.max(cursor,end);
  }
  if(cursor<totalFrames)gaps.push({start:cursor,end:totalFrames-1,frames:totalFrames-cursor});

  const maxGapFrames=gaps.reduce((m,g)=>Math.max(m,g.frames),0);
  const deadGaps=gaps
    .filter(g=>g.frames>maxStaticFrames)
    .map(g=>({start:g.start,end:g.end,durationSec:+(g.frames/fps).toFixed(2)}));

  const firstVisualFrame=visual.length?visual[0].start:null;
  const firstVisualSec=firstVisualFrame===null?null:+(firstVisualFrame/fps).toFixed(2);
  const hookWithinWindow=firstVisualFrame!==null&&firstVisualFrame<=hookWindowFrames;

  const warnings=[];
  if(!hookWithinWindow){
    warnings.push({
      code:'pacing',
      id:'hook',
      start:0,
      end:firstVisualFrame===null?totalFrames-1:Math.max(0,firstVisualFrame-1),
      severity:'WARN',
      reason:'missing_hook',
    });
  }
  for(const g of deadGaps){
    warnings.push({
      code:'pacing',
      id:'timeline',
      start:g.start,
      end:g.end,
      severity:'WARN',
      reason:'dead_frame_gap',
      durationSec:g.durationSec,
    });
  }

  const durationSec=totalFrames/fps;
  const avgBeatSec=+(durationSec/Math.max(1,visual.length)).toFixed(2);
  const pacingLevel=avgBeatSec<=limits.beat_bands_sec.fast_max
    ?'fast'
    :avgBeatSec<=limits.beat_bands_sec.balanced_max
      ?'balanced'
      :'slow';

  return {
    maxStaticLimitSec:limits.max_static_sec,
    hookWindowSec:limits.hook_window_sec,
    firstVisualSec,
    hookWithinWindow,
    maxStaticSec:+(maxGapFrames/fps).toFixed(2),
    deadGaps,
    visualEventCount:visual.length,
    avgBeatSec,
    pacingLevel,
    warnings,
  };
}
