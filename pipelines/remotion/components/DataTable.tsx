import React from 'react';
import {clamp} from '../../../core/fallow/motion';

const ink='#213242',teal='#178379',paper='#fffdf8';

export function computeTableFontSizes(rows:(string|number)[][],boxW:number){
  const cols=Math.max(1,rows[0]?.length??1);
  const colW=boxW/cols;
  const longestHeader=Math.max(1,...(rows[0]??[]).map(c=>String(c).length));
  const bodyCells=rows.slice(1).flat();
  const longestBody=Math.max(1,...(bodyCells.length?bodyCells:[1]).map(c=>String(c).length));
  const headerFontSize=Math.round(clamp((colW-48)/Math.max(6,longestHeader*.56),24,32));
  const bodyFontSize=Math.round(clamp((colW-48)/Math.max(6,longestBody*.55),24,30));
  return {headerFontSize,bodyFontSize};
}

export function DataTable({rows,boxW,activeRow}:{rows:(string|number)[][];boxW:number;activeRow?:number}){
  const {headerFontSize,bodyFontSize}=computeTableFontSizes(rows,boxW);
  return <div style={{
    height:'100%',display:'grid',gridTemplateRows:`repeat(${rows.length},1fr)`,
    background:paper,borderRadius:30,overflow:'hidden',
    border:'3px solid #dce5e6',boxShadow:'0 10px 0 #d9e7e5',
  }}>
    {rows.map((row,i)=>{
      const isHeader=i===0;
      const isHighlighted=!isHeader&&activeRow===i;
      const bg=isHeader?teal:isHighlighted?'#dff1ee':i%2?paper:'#f0f6f5';
      return <div key={i} style={{
        display:'flex',alignItems:'stretch',background:bg,
        color:isHeader?'white':ink,
        borderTop:isHeader?'none':'1.5px solid #dde8e7',
        boxShadow:isHighlighted?`inset 8px 0 0 ${teal}`:undefined,
      }}>
        {row.map((v,j)=><div key={j} style={{
          flex:1,minWidth:0,display:'flex',alignItems:'center',
          justifyContent:j===0?'flex-start':'center',
          padding:j===0?'0 24px 0 38px':'0 24px',
          fontSize:isHeader?headerFontSize:bodyFontSize,
          fontWeight:isHeader?800:isHighlighted||j===1?700:600,
          fontVariantNumeric:'tabular-nums',
          letterSpacing:isHeader?0.2:0,
          whiteSpace:'nowrap',
        }}>{v}</div>)}
      </div>;
    })}
  </div>;
}
