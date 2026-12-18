import React from 'react';
import {CHART_BOX,chartGeometry,type ChartData} from '../layout';
import {easeOutCubic,progressBetween} from '../../../core/fallow/motion';

const ink='#213242',teal='#178379',coral='#e36548',paper='#fffdf8';

export function DataChart({chart,frame,animStart}:{chart:ChartData;frame:number;animStart:number}){
  const {w,h,left,right,top,bottom}=CHART_BOX;
  const plotH=bottom-top;
  const {bars,peakId,minId,maxScale}=chartGeometry(chart);
  const chrome=progressBetween(frame,animStart,animStart+12);
  const unit=chart.unit?` ${chart.unit}`:'';
  const ticks=[0.25,0.5,0.75,1];
  return <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" width="100%" height="100%" style={{overflow:'visible'}}>
    <rect x="0" y="10" width={w} height={h-10} rx="30" fill="#d9e7e5"/>
    <rect x="0" y="0" width={w} height={h-10} rx="30" fill={paper} stroke="#dce5e6" strokeWidth="3"/>
    <text x={w/2} y="76" textAnchor="middle" fontSize="34" fontWeight="900" fill={ink} opacity={chrome}>{chart.title??''}</text>
    {chart.unit&&<g opacity={chrome}>
      <rect x={w-154} y="38" width="94" height="46" rx="23" fill="#edf4f3" stroke="#cde0dd" strokeWidth="2"/>
      <text x={w-107} y="69" textAnchor="middle" fontSize="22" fontWeight="800" fill={teal}>{chart.unit}</text>
    </g>}
    <line x1="60" y1="114" x2={w-60} y2="114" stroke="#e4ecec" strokeWidth="3" opacity={chrome}/>
    {ticks.map(t=>{
      const y=bottom-t*plotH;
      const val=Math.round(maxScale*t);
      return <g key={t} opacity={chrome*.85}>
        <line x1={left} y1={y} x2={right} y2={y} stroke="#e2ebec" strokeWidth="2" strokeDasharray="8 8"/>
        <text x={left-16} y={y+7} textAnchor="end" fontSize="20" fontWeight="700" fill="#6b7f8d">{val}</text>
      </g>;
    })}
    {bars.map((b,i)=>{
      const delay=i*3;
      const u=easeOutCubic(progressBetween(frame,animStart+delay,animStart+24+delay));
      const curH=Math.max(4,b.h*u),curY=bottom-curH;
      const fill=b.color??(b.id===peakId?coral:b.id===minId||b.highlight?teal:'#8bb8b3');
      const r=Math.min(14,b.w/4,curH/2);
      const d=`M${b.x},${bottom} V${curY+r} Q${b.x},${curY} ${b.x+r},${curY} H${b.x+b.w-r} Q${b.x+b.w},${curY} ${b.x+b.w},${curY+r} V${bottom} Z`;
      const cx=b.x+b.w/2;
      const labelFont=b.label.length>12?20:24;
      const inside=curH>=56;
      const textY=curH>=130?curY+Math.min(curH*.54,115):inside?curY+curH*.58:curY-14;
      return <g key={b.id}>
        <path d={d} fill={fill}/>
        <text x={cx} y={textY} textAnchor="middle" fontSize="23" fontWeight="900" fill={inside?paper:(b.id===peakId?coral:ink)} opacity={u}>{b.value}{unit}</text>
        <text x={cx} y={bottom+42} textAnchor="middle" fontSize={labelFont} fontWeight="700" fill={ink} opacity={chrome}>{b.label}</text>
      </g>;
    })}
    <path d={`M${left} ${top-14} V${bottom} H${right}`} fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx={left} cy={bottom} r="6" fill={teal} stroke={ink} strokeWidth="3"/>
  </svg>;
}
