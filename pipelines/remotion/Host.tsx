import React from 'react';
import {faceArt} from '../../core/fallow/head';
import {dimensions} from '../../core/fallow/skeleton';
import {clamp01} from '../../core/fallow/motion';
import {view} from './pose';
import type {Point} from './layout';
const ink='#213242',coral='#e36548',paper='#fffdf8',teal='#178379';
const xy=(a:Point)=>a.x+' '+a.y;
export function Host({v}:{v:ReturnType<typeof view>;f:number}){
  const {feet,scale,dir,think,aim,reach,tip}=v;
  const {head,shoulder,hip,front,back,legs}=v.skeleton;
  const limb=(p:typeof front)=><path d={`M${xy(shoulder)} L${xy(p.elbow)} L${xy(p.hand)}`} strokeWidth="15"/>;
  const glove=(p:Point)=><circle cx={p.x} cy={p.y} r="11.5" fill={paper} strokeWidth="6"/>;
  return <g transform={`translate(${feet.x} ${feet.y}) scale(${dir*scale} ${scale})`} fill="none" stroke={ink} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round">
    {!v.sitting&&<ellipse cx="0" cy="6" rx="116" ry="10" fill="#dae3e4" stroke="none"/>}
    {legs.map(({foot:{x,y},knee,ankle},i)=>{
      return <g key={i}>
        <path d={`M${xy(hip)} L${xy(knee)} L${xy(ankle)}`} strokeWidth="18"/>
        <path d={`M${x-12} ${y} q-2 -27 18 -22 l25 9 q9 6 5 13Z`} fill={coral} strokeWidth="6"/>
      </g>
    })}
    {limb(back)}
    {glove(back.hand)}
    <path d={`M${xy(hip)} Q${(hip.x+shoulder.x)/2-6} ${hip.y-67} ${xy(shoulder)} L${xy(head)}`} strokeWidth="22"/>
    <path d={`M${xy(shoulder)} q-35 11 -90 ${8+v.sway} l10 16 -8 13 Q${shoulder.x-40} ${shoulder.y+43+v.sway} ${xy(shoulder)}Z`} fill={teal} strokeWidth="5"/>
    <g transform={`translate(${xy(head)}) rotate(${v.angle})`}>
      <g dangerouslySetInnerHTML={{__html:faceArt(v.face)}}/>
    </g>
    {limb(front)}
    <path d={`M${shoulder.x-21} ${shoulder.y-9}q22 7 43 0l-1 19q-19 7 -42 0Z`} fill={teal} strokeWidth="5"/>
    {reach>0&&Math.hypot(aim.x-front.hand.x,aim.y-front.hand.y)>151&&
      <g opacity={reach**5}><path d={`M${xy(tip)}L${xy(aim)}`} stroke={coral} strokeDasharray="3 8" strokeWidth="2.4" opacity=".56"/>
        <circle cx={aim.x} cy={aim.y} r="7" fill={coral} stroke={paper} strokeWidth="2.5"/></g>}
    <g id="baton" transform={`translate(${xy(front.hand)}) rotate(${v.pointerAngle})`}>
      <path d={`M-23 0H${dimensions.baton}`} stroke={paper} strokeWidth="13"/>
      <path d={`M-23 0H${dimensions.baton}`} strokeWidth="7.5"/>
      <path d="M-20 0H22" strokeWidth="13"/>
      <path d="M16 0h5" stroke={teal} strokeWidth="10"/>
      <circle cx={dimensions.baton} r="9.5" fill={coral} stroke={paper} strokeWidth="3"/>
    </g>
    {glove(front.hand)}
    {v.surprise>0&&<g opacity={v.surprise} transform={`translate(${head.x-41} ${head.y-82})`} strokeWidth="6" stroke={coral}>
      <path d="M-8 1l-15 -16M8 -7l-4 -21"/></g>}
    {v.alert>.05&&<g opacity={clamp01(v.alert)} transform={`translate(${head.x+50} ${head.y-86-6*v.alert})`} stroke={coral} strokeWidth="6.5" strokeLinecap="round">
      <line x1="0" y1="-22" x2="0" y2="-4"/><circle cx="0" cy="8" r="3.5" fill={coral} stroke="none"/>
    </g>}
    {v.celebrate>.05&&<g opacity={clamp01(v.celebrate)} transform={`translate(${head.x} ${head.y-92-8*v.celebrate})`} stroke={coral} strokeWidth="5" strokeLinecap="round">
      <path d="M-46 10 l-14 -14 M0 -4 l0 -18 M46 10 l14 -14"/>
    </g>}
    {v.think>.01&&<text x={head.x+92} y={head.y-53-10*think} opacity={think} stroke="none" fontWeight="900" fontSize="55" fill={teal}>?</text>}
  </g>
}
