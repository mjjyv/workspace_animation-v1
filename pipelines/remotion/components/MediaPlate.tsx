import React from 'react';
import {Freeze,OffthreadVideo,Sequence,staticFile} from 'remotion';
import type {Event,Timeline,TimelineObject} from '../types';
import {SemanticZoomOverlay} from './SemanticZoomOverlay';

const ink='#213242',teal='#178379',coral='#e36548',paper='#fffdf8';
const asset=(s:string)=>staticFile(s.replace(/^\//,''));

type Segment={start:number;end:number;playing:boolean;mediaOffset:number};

export function videoSegments(e:Event,t:Timeline,activeStart:number):Segment[]{
  const mediaActs=t.events
    .filter(a=>a.kind==='ACT'&&a.target?.split('.')[0]===e.name&&(a.sideEffect==='media.play'||a.sideEffect==='media.pause')&&a.start>=e.start)
    .sort((a,b)=>a.start-b.start);
  let playing=e.state==='playing'?true:e.state==='paused'?false:mediaActs[0]?.sideEffect==='media.play'?false:true;
  const endFrame=Math.max(activeStart+1,t.events.find(a=>a.kind==='ACT'&&a.name==='sweep_clear'&&a.start>=e.start)?.end??t.totalFrames);
  const segs:Segment[]=[];
  let cursor=activeStart,offset=0;
  for(const act of mediaActs){
    if(act.start>cursor&&act.start<endFrame){
      segs.push({start:cursor,end:act.start,playing,mediaOffset:offset});
      if(playing)offset+=act.start-cursor;
      cursor=act.start;
    }
    playing=act.sideEffect==='media.play';
  }
  if(endFrame>cursor)segs.push({start:cursor,end:endFrame,playing,mediaOffset:offset});
  return segs;
}

export function MediaPlate({e,obj,t,f,activeStart,zoom=1}:{e:Event;obj:TimelineObject;t:Timeline;f:number;activeStart:number;zoom?:number}){
  if(obj.type==='manim_alpha'){
    return <div style={{position:'relative',width:'100%',height:'100%'}}>
      <Sequence from={activeStart}>
        <OffthreadVideo transparent muted src={asset(obj.source)} style={{width:'100%',height:'100%'}}/>
      </Sequence>
      <SemanticZoomOverlay e={e} obj={obj} f={f} zoom={zoom} isPlaying={true}/>
    </div>;
  }
  const radius=e.radius??24;
  if(obj.type==='gif'){
    const src=asset(obj.playSource??obj.source);
    return <div style={{width:'100%',height:'100%',borderRadius:radius,overflow:'hidden',background:paper,border:'3px solid #dce5e6',boxShadow:'0 8px 0 #d9e7e5'}}>
      <Sequence from={activeStart}>
        <OffthreadVideo muted src={src} style={{width:'100%',height:'100%',objectFit:'cover'}}/>
      </Sequence>
    </div>;
  }
  const segs=videoSegments(e,t,activeStart);
  const cur=segs.find(s=>f>=s.start&&f<s.end)??segs[0];
  const isPlaying=cur?.playing??false;
  const btn=obj.regions?.play_btn??[0.03,0.79,0.085,0.15];
  const bx=(btn[0]+btn[2]/2)*100,by=(btn[1]+btn[3]/2)*100;
  const totalSpan=Math.max(1,(segs.at(-1)?.end??activeStart+1)-activeStart);
  const mediaPos=cur?(cur.mediaOffset+(cur.playing?Math.max(0,f-cur.start):0)):0;
  const pct=Math.min(100,Math.max(0,(mediaPos/totalSpan)*100));
  return <div style={{position:'relative',width:'100%',height:'100%',borderRadius:radius,overflow:'hidden',background:paper,border:`4px solid ${ink}`,boxShadow:'0 10px 0 #d9e7e5'}}>
    {segs.map(s=>s.playing?
      <Sequence key={s.start} from={s.start} durationInFrames={s.end-s.start}>
        <OffthreadVideo muted src={asset(obj.source)} trimBefore={s.mediaOffset} style={{width:'100%',height:'100%',objectFit:'cover'}}/>
      </Sequence>:
      <Sequence key={s.start} from={s.start} durationInFrames={s.end-s.start}>
        <Freeze frame={s.mediaOffset}>
          <OffthreadVideo muted src={asset(obj.source)} style={{width:'100%',height:'100%',objectFit:'cover'}}/>
        </Freeze>
      </Sequence>
    )}
    <SemanticZoomOverlay e={e} obj={obj} f={f} zoom={zoom} isPlaying={isPlaying}/>
    <div style={{position:'absolute',left:`${bx}%`,top:`${by}%`,transform:'translate(-50%,-50%)',pointerEvents:'none'}}>
      <div style={{position:'relative',width:56,height:56,borderRadius:'50%',background:paper,border:`3.5px solid ${ink}`,boxShadow:'0 4px 0 rgba(33,50,66,0.2)',display:'flex',alignItems:'center',justifyContent:'center'}}>
        {isPlaying?
          <svg width="24" height="24" viewBox="0 0 24 24"><rect x="5" y="4" width="5" height="16" rx="2" fill={teal}/><rect x="14" y="4" width="5" height="16" rx="2" fill={teal}/></svg>:
          <svg width="24" height="24" viewBox="0 0 24 24"><path d="M7 4.5 L19.5 12 L7 19.5 Z" fill={coral} stroke={coral} strokeWidth="2" strokeLinejoin="round"/></svg>
        }
        {!isPlaying&&f>=activeStart&&<span style={{position:'absolute',left:'calc(100% + 10px)',whiteSpace:'nowrap',padding:'5px 12px',borderRadius:99,background:ink,color:paper,fontSize:16,fontWeight:900,letterSpacing:.8}}>PAUSED</span>}
      </div>
    </div>
    <div style={{position:'absolute',left:0,right:0,bottom:0,height:7,background:'rgba(220,229,230,0.85)'}}>
      <div style={{height:'100%',width:`${pct}%`,background:isPlaying?teal:coral}}/>
    </div>
  </div>;
}
