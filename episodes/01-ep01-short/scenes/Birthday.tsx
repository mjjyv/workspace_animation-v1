import React from 'react';
import {date,face} from './birthdayArt';
import {mix,pen,tween} from '../../../pipelines/remotion/pose';
import {smoothstep as smooth,easeOutBackSubtle,progressBetween} from '../../../core/fallow/motion';
import type {Timeline} from '../../../pipelines/remotion/types';

const ink='#213242',teal='#178379',coral='#e36548',paper='#fffdf8';
const portraits=Array.from({length:23},(_,i)=>face(i));
const calendars=[date(0,0,teal,'Bạn A'),date(0,0,coral,'Bạn B')];
// Keep the two selected people on the same stage across all three story beats.
export function Birthday({t,f}:{t:Timeline;f:number}){
  const act=(name:string)=>t.events.find(e=>e.name===name)!;
  const reveal=act('paste_in'),point=act('point_to'),circle=act('circle_highlight');
  const [first,second]=t.events.filter(e=>e.name==='sweep_clear');
  const pull=act('pull_heavy'),type=act('type_text'),line=act('underline_highlight');
  const gather=smooth(first.start+2,pull.end-8,f),compact=smooth(second.start-3,type.start-9,f);
  const select=smooth(point.start+3,point.start+16,f),life=smooth(reveal.start-6,reveal.start+22,f);
  const day=circle.box!,cx=day.x+day.w/2,cy=day.y+day.h/2;
  const radius=1-compact*.52;
  const head1=smooth(first.start,first.end,f),head2=smooth(second.start,second.end,f);
  const path=(u:number,round:boolean)=>{
    const n=100;
    return Array.from({length:n+1},(_,j)=>{
      const p=pen(round?day:line.box!,u*j/n,round);
      return p.x+','+p.y;
    }).join(' ');
  };
  const pos=(i:number)=>{
    const x=cx+i*507;
    return {x:mix(x,1336+252*i,compact),y:mix(cy,587,compact)};
  };
  return <svg width="1920" height="1080" style={{position:'absolute',overflow:'visible'}} fill={ink} strokeLinecap="round" strokeLinejoin="round">
    <g opacity={.55+.45*life} transform={`translate(0 ${(1-life)*18})`}>
      <rect x="534" y="177" width="1220" height="724" rx="44" fill="#dce7e6"/>
      <rect x="526" y="167" width="1220" height="724" rx="44" fill={paper} stroke={ink} strokeWidth="5"/>
      <path d="M579 309H1694" stroke="#d8e4e3" strokeWidth="4"/>
      <g fontWeight="900">
        {['Một căn phòng','Trùng ngày sinh?','Ít nhất một cặp trùng ngày sinh'].map((s,i)=>{
          const a=Math.max(0,2*[1-head1,head1-head2,head2][i]-1);
          return <text key={s} opacity={a} x="589" y={257+14*(1-a)} fontSize={i===2?48:61}>{s}</text>;
        })}
        <g transform={`translate(1557 239) scale(${1+.07*Math.sin(select*Math.PI)})`}>
          <rect x="-133" y="-39" width="266" height="78" fill={teal} rx="39"/>
          <text textAnchor="middle" y="14" fontSize="42" fill="white">23 người</text>
        </g>
      </g>
    </g>
    {[0,1].map(i=>{
      const pt=pos(i),inAt=pull.start+10+i*8;
      const enter=easeOutBackSubtle(progressBetween(f,inAt,pull.end+8+i*8));
      const u=tween(t,circle,f-7*i);
      return <g key={i} transform={`translate(${pt.x} ${pt.y+(1-enter)*58}) scale(${radius*enter})`} opacity={Math.min(1,enter*2)}>
        <g transform="translate(0 -412)" dangerouslySetInnerHTML={{__html:calendars[i]}}/>
        {u>0&&<polyline points={path(u,true)} transform={`translate(${-cx} ${-cy})`} stroke={coral} strokeWidth="9" fill="none"/>}
      </g>;
    })}
    {portraits.map((art,i)=>{
      const r=Math.floor(i/8),x=648+(i%8)*139+(r===2?69:0),y=410+175*r;
      const enter=easeOutBackSubtle(progressBetween(f,reveal.start+4+i*2,reveal.start+24+i*2));
      const pair=i<2,q=pair?gather:0;
      const vanish=pair?0:smooth(first.start+r*4,first.end+14+r*4,f);
      const pt=pos(i),px=mix(x,pt.x-116*radius,q),py=mix(y,pt.y+125*radius,q)-Math.sin(q*Math.PI)*(i?55:25);
      const emph=pair?select*(1-q):0;
      const size=enter*mix(1+.1*emph,.61*radius,q)*(1-.12*vanish);
      return <g key={i} opacity={Math.max(0,1-vanish)*(pair?1:1-.5*select)} transform={`translate(${px} ${py+18*(1-enter)}) scale(${size})`}>
        {pair&&<circle r="65" cy="7" fill={i?'#fce4db':'#d8efea'} stroke={i?coral:teal} strokeWidth="4" opacity={emph}/>}
        <g dangerouslySetInnerHTML={{__html:art}}/>
      </g>;
    })}
    <g transform={`translate(${mix(cx+253.5,1462,compact)} ${mix(cy,587,compact)}) scale(${radius})`}>
      <path d="M-24 -14h48m-48 28h48" stroke={ink} strokeWidth="12" opacity={smooth(pull.end,pull.end+16,f)}/>
    </g>
    {compact>0&&<g opacity={compact}>
      <text x="933" y="453" textAnchor="middle" fontWeight="700" fontSize="43" fill={ink}>Xác suất</text>
      <g fontSize="181" textAnchor="middle" fontWeight="900" fill={teal}>
        <text x="933" y="635" opacity={1-smooth(type.start-8,type.start,f)}>?</text>
        {[...act('answer').text!].map((s,i)=>{
          const a=smooth(type.start+4*i,type.start+4*i+6,f);
          const x=[725,832,912,990,1130][i];
          return <text key={i} x={x} opacity={a} y={635+24*(1-a)}>{s}</text>;
        })}
      </g>
      {f>=line.start&&<polyline points={path(tween(t,line,f),false)} stroke={coral} strokeWidth="10" fill="none"/>}
    </g>}
  </svg>;
}
