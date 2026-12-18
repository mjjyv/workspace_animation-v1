import {world} from '../core/fallow/skeleton.ts';
import {view} from '../pipelines/remotion/pose.ts';
import {overlaps,bounds,chartGeometry,CHART_BOX} from '../pipelines/remotion/layout.ts';

export function risks(box,v){
  const origin={...v.feet,dir:v.dir,scale:v.scale};
  const [head,shoulder,hip]=[v.head,v.shoulder,v.hip].map(p=>world(p,origin));
  const r=75*v.scale,p=32*v.scale;
  const skull={x:head.x-r,y:head.y-r,w:2*r,h:2*r};
  const torso={x:Math.min(shoulder.x,hip.x)-p,y:Math.min(shoulder.y,hip.y)-p,
    w:Math.abs(shoulder.x-hip.x)+2*p,h:Math.abs(shoulder.y-hip.y)+2*p};
  const margin=24/v.zoom;
  const x=(box.x-v.cam.x)*v.zoom+960,y=(box.y-v.cam.y)*v.zoom+540;
  const right=x+box.w*v.zoom,bottom=y+box.h*v.zoom;
  if(right<=0||bottom<=0||x>=1920||y>=1080)return [];
  const result=[];
  if(x<24||y<24||right>1896||bottom>1056)result.push('crop');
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

export function inspect(t){
  if(t.meta.staging==='birthday')return {checkedFrames:0,skipped:'Cảnh birthday dùng hình học riêng',warnings:[]};
  const warnings=[],last=new Map();
  const areas=new Map();
  const camMoves=t.events.filter(e=>e.kind==='CAM');
  const sitJumps=t.events.filter(e=>e.kind==='ACT'&&e.name==='sit_on');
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
  for(let f=0;f<t.totalFrames;f++){
    const v=view(t,f);
    if(v.clear>0)continue;
    const activeCam=camMoves.find(e=>e.start<=f&&f<e.end);
    const camMoving=Boolean(activeCam);
    const sitJumping=sitJumps.some(e=>e.start<=f&&f<e.end);
    let area=0;
    for(const e of v.layers){
      const b=e.box;
      const width=Math.min(b.x+b.w,v.cam.x+960/v.zoom)-Math.max(b.x,v.cam.x-960/v.zoom);
      const height=Math.min(b.y+b.h,v.cam.y+540/v.zoom)-Math.max(b.y,v.cam.y-540/v.zoom);
      if(width<=0||height<=0)continue;
      area+=width*height*v.zoom**2;
      const type=t.objects[e.name].type;
      if(!['kinetic_text','chart','react_table'].includes(type))continue;
      const rects=areas.get(e);
      const issues=new Set(rects.flatMap(rect=>risks(rect,v)));
      if(rects.length>1&&rects.some(a=>a.x+a.w<=v.cam.x-960/v.zoom||a.x>=v.cam.x+960/v.zoom||
        a.y+a.h<=v.cam.y-540/v.zoom||a.y>=v.cam.y+540/v.zoom))issues.add('crop');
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
      if(type==='kinetic_text'&&b.w*1.38*v.zoom/[...e.text].length<32)warn('small',e.name,f,'ERROR','small_text');
    }
    if(area+(224*450)*(v.scale*v.zoom)**2>.6*1920*1080){
      const zoomIntent=v.zoom>=1.25||(activeCam?.name==='zoom_in'&&(activeCam.zoom??1)>=1.25)||(camMoving&&v.zoom>1.01);
      const closeZoom=v.zoom>=2||(activeCam?.name==='zoom_in'&&(activeCam.zoom??1)>=2);
      warn('space','canvas',f,zoomIntent?'INFO':'ERROR',closeZoom?'intentional_close_zoom':zoomIntent?'intentional_zoom':'low_whitespace');
    }
  }
  return {checkedFrames:t.totalFrames,warnings};
}
