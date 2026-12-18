import React,{useEffect,useState} from 'react';
import {AbsoluteFill,getInputProps,Audio,Composition,Img,continueRender,delayRender,cancelRender,registerRoot,staticFile,useCurrentFrame} from 'remotion';
import {Birthday} from '../../episodes/01-ep01-short/scenes/Birthday';
import {Host} from './Host';
import {DataChart} from './components/DataChart';
import {DataTable} from './components/DataTable';
import {MediaPlate} from './components/MediaPlate';
import {view,tween,pen,mix} from './pose';
import type {Timeline,Event} from './types';
import {canvasPage,center} from './layout';
import {progressBetween as progress} from '../../core/fallow/motion';
type Props={timeline:Timeline;previewAudio?:boolean};
const ink='#213242',coral='#e36548',teal='#178379';
const asset=(s:string)=>staticFile(s.replace(/^\//,''));
function Fonts(){
  const [handle]=useState(()=>delayRender('Lato VI'));
  useEffect(()=>{
    Promise.all(['Regular','Bold','Black'].map(async(name,i)=>{
      const font=new FontFace('LatoV2',`url("${staticFile('fonts/Lato-'+name+'.ttf')}")`,{weight:['400','700','900'][i]});
      document.fonts.add(await font.load());
    })).then(()=>continueRender(handle)).catch(cancelRender);
  },[handle]);
  return null;
}
function Plate({e,t,f,next,zoom}:{e:Event;t:Timeline;f:number;next?:Event;zoom:number}){
  const obj=t.objects[e.name],b=e.box!,c=center(b);
  const intro=t.events.find(a=>a.kind==='ACT'&&a.target?.split('.')[0]===e.name&&(a.line===e.line||(a.start>=e.start&&a.start<=e.start+120)));
  const activeStart=intro?intro.start:e.start;
  const p=intro?tween(t,intro,f):progress(f,e.start,e.start+14);
  const type=intro?.name==='type_text';
  const dim=t.presets['MOT:fade_dim'];
  const d=next?progress(f,next.start,next.start+dim.default_duration_ms*.06):0;
  const s=(intro?.name==='paste_in'||intro?.name==='pop_gif'?mix(.59,1,p):1)*mix(1,dim.target_scale,d);
  const tilt=intro?.motion?t.presets[intro.motion].micro_tilt_deg??0:0;
  const x=(1-p)*(intro?.name==='pull_heavy'?1120:intro?.name==='pull_slide'?680:type?0:340);
  const text=e.text??'';
  const split=[...text];
  const hiddenBeforeIntro=!!intro&&f<intro.start;
  const zIndex=obj.type==='kinetic_text'?20:10;
  const activeAct=t.events.find(a=>a.kind==='ACT'&&f>=a.start&&f<=a.end+20&&a.target?.startsWith(e.name+'.row'));
  const activeRow=activeAct?.target?.match(/\.row(\d+)/)?.[1]?Number(activeAct.target.match(/\.row(\d+)/)![1])-1:undefined;
  return <div style={{position:'absolute',left:b.x,top:b.y,width:b.w,height:b.h,zIndex,opacity:hiddenBeforeIntro?0:Math.min(1,Math.max(0,p*4))*mix(1,dim.target_opacity,d),
    transform:`translateX(${x}px) scale(${s}) rotate(${tilt*(1-p)}deg)`,transformOrigin:`${c.x-b.x}px ${c.y-b.y}px`}}>
    {obj.type==='image'?<Img src={asset(obj.source)} style={{width:'100%',height:'100%',objectFit:'fill',...(e.radius!==undefined?{borderRadius:e.radius}:{})}}/>:
    obj.type==='manim_alpha'||obj.type==='video'||obj.type==='gif'?<MediaPlate e={e} obj={obj} t={t} f={f} activeStart={activeStart} zoom={zoom}/>:
    obj.type==='kinetic_text'?<div style={{height:'100%',display:'flex',alignItems:'center',justifyContent:'center',fontSize:Math.min(237,b.h*.65,b.w*1.38/Math.max(1,split.length)),fontWeight:900,color:teal,letterSpacing:'-.02em',whiteSpace:'pre'}}>
      {split.map((char,i)=>{const q=type?progress(f,activeStart+4*i,activeStart+4*i+4):1;return <span key={i} style={{opacity:q,transform:`translateY(${(1-q)*36}px)`}}>{char}</span>})}</div>:
    obj.type==='chart'&&obj.chart?<DataChart chart={obj.chart} frame={f} animStart={activeStart}/>:
    obj.type==='react_table'?<DataTable rows={obj.rows!} boxW={b.w} activeRow={activeRow}/>:
    <div style={{height:'100%',display:'grid',gridTemplateRows:`repeat(${obj.rows!.length},1fr)`,background:'white',borderRadius:30,overflow:'hidden',boxShadow:'0 8px 0 #d9e7e5'}}>
      {obj.rows!.map((row,i)=><div key={i} style={{display:'flex',background:i===0?teal:i%2?'white':'#edf4f3',color:i===0?'white':ink}}>
        {row.map((v,j)=><div key={j} style={{flex:1,minWidth:0,display:'grid',placeItems:'center',fontSize:Math.min(52,930/row.length/Math.max(1,String(v).length)*1.5),fontWeight:700,
          background:obj.type==='chart'&&typeof v==='number'?`linear-gradient(90deg,#aedbd4 ${Math.min(100,Math.max(0,v))}%,transparent 0)`:undefined}}>{v}</div>)}
      </div>)}
    </div>}
  </div>;
}
function Board({timeline:t,previewAudio}:Props){
  const f=useCurrentFrame(),v=view(t,f),sweep=t.presets['MOT:clear_sweep'];
  const isVertical=t.height>t.width;
  const aspect=isVertical?'9:16':'16:9';
  const host=<svg width={t.width} height={t.height} style={{position:'absolute',overflow:'visible',zIndex:40}}><Host v={v} f={f}/></svg>;
  const behind=v.layers.some(l=>l.behind);
  const nextSamePage=(e:Event)=>{
    const ep=canvasPage(e.box!,aspect),idx=v.layers.indexOf(e);
    return v.layers.slice(idx+1).find(l=>{const p=canvasPage(l.box!,aspect);return p.px===ep.px&&p.py===ep.py});
  };
  return <AbsoluteFill style={{fontFamily:'LatoV2',background:'#F8F9FA',color:ink,overflow:'hidden'}}>
    <Fonts/>
    {previewAudio&&<Audio src={asset(t.meta.voiceover_file)}/>}
    <AbsoluteFill style={{zIndex:0,backgroundImage:'radial-gradient(#dce3e5 1.45px, transparent 1.5px)',backgroundSize:'44px 44px',opacity:.52}}/>
    <AbsoluteFill style={{isolation:'isolate',transformOrigin:'0 0',transform:`translate(${t.width/2}px,${t.height/2}px) scale(${v.zoom}) translate(${-v.cam.x}px,${-v.cam.y}px)`}}>
      {t.meta.staging==='birthday'?<><Birthday t={t} f={f}/>{host}</>:<>
      {behind&&<div style={{position:'absolute',inset:0,zIndex:5,pointerEvents:'none'}}>{host}</div>}
      <AbsoluteFill style={{zIndex:10,opacity:1-v.clear,transform:`translateX(${-sweep.exit_offset_px*v.clear}px)`}}>
        {[...v.layers].sort((a,b)=>Number(t.objects[a.name].type==='kinetic_text')-Number(t.objects[b.name].type==='kinetic_text')).map(e=>
          <Plate key={e.start+e.name} e={e} t={t} f={f} next={nextSamePage(e)} zoom={v.zoom}/>)}
        <svg width={t.width} height={t.height} style={{position:'absolute',overflow:'visible',zIndex:30}}>
          {v.marks.map(m=>{
            const u=tween(t,m,f),n=Math.max(1,Math.ceil(u*130));
            const pts=Array.from({length:n+1},(_,i)=>pen(m.box!,u*i/n,m.name==='circle_highlight'));
            return <polyline key={m.start} points={pts.map(a=>a.x+','+a.y).join(' ')} fill="none" stroke={coral} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round"/>;
          })}
        </svg>
      </AbsoluteFill>
      {!behind&&<div style={{position:'absolute',inset:0,zIndex:40,pointerEvents:'none'}}>{host}</div>}
      </>}
    </AbsoluteFill>
    <div style={{position:'absolute',zIndex:50,opacity:Math.max(0,1-(v.zoom-1)*3),left:isVertical?44:88,right:isVertical?44:undefined,top:isVertical?52:62,display:'flex',gap:isVertical?14:20,alignItems:'center',fontWeight:900,fontSize:isVertical?26:29,letterSpacing:1.5}}>
      <span style={{width:isVertical?16:20,height:isVertical?16:20,flexShrink:0,background:coral,borderRadius:20}}/>{t.meta.title.toLocaleUpperCase('vi')}
    </div>
    <div style={{position:'absolute',zIndex:50,...(isVertical?{top:124,left:44,right:44}:{bottom:49,left:90,right:90}),height:5,borderRadius:6,background:'#dce5e6'}}>
      <div style={{height:5,background:teal,width:(100*(f+1)/t.totalFrames)+'%',borderRadius:6}}/>
    </div>
  </AbsoluteFill>;
}
const Root=()=> <Composition defaultProps={getInputProps() as Props} id="Whiteboard" component={Board} width={1920} height={1080} fps={60} durationInFrames={60}
 calculateMetadata={({props})=>({durationInFrames:props.timeline.totalFrames,fps:props.timeline.fps,width:props.timeline.width,height:props.timeline.height})}/>;
registerRoot(Root);
