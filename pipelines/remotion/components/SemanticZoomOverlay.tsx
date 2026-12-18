import React from 'react';
import {smoothstep} from '../../../core/fallow/motion';
import type {Event,TimelineObject} from '../types';

const ink='#213242',teal='#178379',coral='#e36548',paper='#fffdf8';

export function SemanticZoomOverlay({e,obj,f,zoom,isPlaying}:{e:Event;obj:TimelineObject;f:number;zoom:number;isPlaying:boolean}){
  const w=e.box?.w??1120,h=e.box?.h??700;
  if(e.name==='sim_blackhole_light'){
    const lod=smoothstep(1.25,1.95,zoom);
    if(lod<=0.01)return null;
    const eh=obj.regions?.event_horizon??[0.375,0.3036,0.25,0.3929];
    const cx=(eh[0]+eh[2]/2)*w,cy=(eh[1]+eh[3]/2)*h;
    const rEh=Math.min(eh[2]*w,eh[3]*h)*0.47;
    const rPs=rEh*1.48;
    const cones=Array.from({length:6},(_,i)=>i*Math.PI/3+0.25);
    const photons=[0,1,2].map(i=>f*0.042+i*(Math.PI*2/3));
    return <svg viewBox={`0 0 ${w} ${h}`} width="100%" height="100%" style={{position:'absolute',inset:0,pointerEvents:'none',overflow:'visible',opacity:lod}}>
      <circle cx={cx} cy={cy} r={rPs} fill="none" stroke={teal} strokeWidth="2.4" strokeDasharray="10 8" vectorEffect="non-scaling-stroke"/>
      <circle cx={cx} cy={cy} r={rEh} fill="none" stroke={coral} strokeWidth="2.8" vectorEffect="non-scaling-stroke"/>
      {photons.map((ang,i)=><g key={i} transform={`translate(${cx+rPs*Math.cos(ang)} ${cy+rPs*Math.sin(ang)})`}>
        <circle r="7" fill={teal} opacity="0.28"/>
        <circle r="3.6" fill={teal} stroke={paper} strokeWidth="1.4" vectorEffect="non-scaling-stroke"/>
      </g>)}
      {cones.map((ang,i)=>{
        const r0=rEh*1.12,r1=rEh*0.76;
        const x0=cx+r0*Math.cos(ang),y0=cy+r0*Math.sin(ang);
        const x1=cx+r1*Math.cos(ang+0.18),y1=cy+r1*Math.sin(ang+0.18);
        const deg=(Math.atan2(y1-y0,x1-x0)*180/Math.PI);
        return <g key={i} transform={`translate(${x0} ${y0}) rotate(${deg})`}>
          <path d="M0 0 L26 -9 L26 9 Z" fill={coral} fillOpacity="0.18" stroke={coral} strokeWidth="1.5" vectorEffect="non-scaling-stroke"/>
          <line x1="0" y1="0" x2="28" y2="0" stroke={coral} strokeWidth="2" vectorEffect="non-scaling-stroke"/>
          <path d="M22 -4 L30 0 L22 4" fill="none" stroke={coral} strokeWidth="2" vectorEffect="non-scaling-stroke"/>
        </g>;
      })}
      <g transform={`translate(${cx+rPs*0.72} ${cy-rPs*0.62})`}>
        <line x1="-14" y1="12" x2="8" y2="0" stroke={teal} strokeWidth="1.8" vectorEffect="non-scaling-stroke"/>
        <rect x="8" y="-14" width="176" height="28" rx="14" fill={paper} stroke={teal} strokeWidth="1.8" vectorEffect="non-scaling-stroke"/>
        <text x="96" y="4" textAnchor="middle" fontSize="13.5" fontWeight="800" fill={ink}>Vòng photon · 1.5 Rs</text>
      </g>
      <g transform={`translate(${cx-rEh*1.08} ${cy-rEh*0.26})`}>
        <line x1="18" y1="8" x2="-4" y2="0" stroke={coral} strokeWidth="1.8" vectorEffect="non-scaling-stroke"/>
        <rect x="-178" y="-14" width="174" height="28" rx="14" fill={paper} stroke={coral} strokeWidth="1.8" vectorEffect="non-scaling-stroke"/>
        <text x="-91" y="5" textAnchor="middle" fontSize="13.5" fontWeight="800" fill={ink}>Chân trời sự kiện · Rs</text>
      </g>
      <g transform={`translate(${cx+rPs*0.82} ${cy+rEh*0.22})`}>
        <rect x="0" y="-14" width="212" height="28" rx="14" fill={ink}/>
        <text x="106" y="5" textAnchor="middle" fontSize="13" fontWeight="800" fill={paper}>v_esc &gt; c · Ánh sáng bị giữ lại</text>
      </g>
    </svg>;
  }
  if(e.name==='vid_rocket_launch'){
    const lod=(isPlaying?0.2:1)*smoothstep(1.25,1.85,zoom);
    if(lod<=0.01)return null;
    const tz=obj.regions?.thruster_zone??[0.3696,0.5309,0.2609,0.2896];
    const x=tz[0]*w,y=tz[1]*h,zw=tz[2]*w,zh=tz[3]*h;
    const cx=x+zw/2,cy=y+zh/2;
    const pulse=Math.sin(f*0.18)*3;
    return <svg viewBox={`0 0 ${w} ${h}`} width="100%" height="100%" style={{position:'absolute',inset:0,pointerEvents:'none',overflow:'visible',opacity:lod}}>
      <rect x={x} y={y} width={zw} height={zh} rx="14" fill="none" stroke={coral} strokeWidth="2.2" strokeDasharray="8 6" vectorEffect="non-scaling-stroke"/>
      <line x1={cx-14} y1={cy} x2={cx+14} y2={cy} stroke={coral} strokeWidth="1.8" vectorEffect="non-scaling-stroke"/>
      <line x1={cx} y1={cy-14} x2={cx} y2={cy+14} stroke={coral} strokeWidth="1.8" vectorEffect="non-scaling-stroke"/>
      {[-34,0,34].map((dx,i)=><g key={i} transform={`translate(${cx+dx} ${y+zh+8+pulse})`}>
        <line x1="0" y1="0" x2="0" y2="28" stroke={coral} strokeWidth="2.4" vectorEffect="non-scaling-stroke"/>
        <path d="M-6 20 L0 29 L6 20" fill="none" stroke={coral} strokeWidth="2.4" vectorEffect="non-scaling-stroke"/>
      </g>)}
      <g transform={`translate(${x-14} ${cy-12})`}>
        <line x1="14" y1="0" x2="-4" y2="0" stroke={ink} strokeWidth="2" vectorEffect="non-scaling-stroke"/>
        <rect x="-228" y="-17" width="224" height="34" rx="17" fill={paper} stroke={ink} strokeWidth="2" vectorEffect="non-scaling-stroke"/>
        <text x="-116" y="5" textAnchor="middle" fontSize="13.5" fontWeight="900" fill={ink}>Lực đẩy phản lực · v₂ = 11,2 km/s</text>
      </g>
    </svg>;
  }
  return null;
}
