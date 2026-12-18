import {clamp,mix,smoothstep as smooth} from './motion.ts';
import type {Point} from './skeleton.ts';

export type Expression={blink:number;look:number;audience:number;surprise:number;smile:number;think:number};
export const expressions={
  neutral:{look:0,audience:0,surprise:0,smile:0,think:0},
  curious:{look:-.88,audience:0,surprise:.63,smile:0,think:1},
  greeting:{look:-.65,audience:0,surprise:0,smile:1,think:0},
  startled:{look:-.85,audience:.12,surprise:1,smile:0,think:0},
  pleased:{look:0,audience:.87,surprise:0,smile:1,think:0},
} as const;
export function expression(channels:Partial<Expression>={}):Expression{
  return {...expressions.neutral,blink:1,...channels};
}

// Explicit blink cues use seconds. Without cues, replay the deterministic 60 fps schedule.
export function blinkAt(t:number,cues?:readonly number[]){
  let blink=1;
  if(cues){
    for(const time of cues)blink=Math.min(blink,1-.93*(1-smooth(.009,.093,Math.abs(t-time))));
  }else{
    const f=Math.round(t*60);
    for(let next=0,i=1;next<f+12;i++){
      const z=Math.sin(i*27.53)*10007;
      next+=Math.round(210+clamp(26*Math.sqrt(-2*Math.log(Math.max(.0001,z-Math.floor(z))))*Math.cos(i*37.293),-60,60));
      blink=Math.min(blink,clamp(Math.abs(f-next)/5,.08,1));
    }
  }
  return blink;
}
export function gazeToward(from:Point,to:Point,t:number,start:number,end:number){
  const u=smooth(start,end,t);
  return {x:mix(from.x,to.x,u),y:mix(from.y,to.y,u)};
}
export const gazeLevel=(targetY:number,originY:number,offset:number,think:number,surprise:number,audience:number)=>
  clamp((targetY-originY-offset)/350-.65*think-.35*surprise,-1,1)*(1-audience);
