import {clamp01,smoothstep} from './motion.ts';

/** A finite walk. The moving foot lands in world space before the other lifts.
 * At either endpoint both feet are planted in the original stance. */
export function walk(t:number,start:number,end:number,from:number,to:number,scale=1,stance=40){
  const direction=Math.sign(to-from)||1;
  const distance=Math.abs(to-from);
  const count=Math.max(2,2*Math.round(distance/(170*scale)));
  const u=clamp01((t-start)/Math.max(end-start,1e-6));
  // Ease just the entry and exit, with a constant travel speed in between.
  const edge=.45/count;
  const ramp=(z:number)=>z<edge?z*z/(2*edge):z-edge/2;
  const progress=(z:number)=>z>.5?1-ramp(1-z)/(1-edge):ramp(z)/(1-edge);
  const x=from+(to-from)*progress(u);
  const width=stance*scale;
  const k=Math.min(count-1,Math.floor(count*u)),p=count*u-k;
  // At step k the foot moves between contacts k-1 and k+1.
  const mark=(j:number)=>j<1?(j===0?width:-width):
    j>=count-1?distance+(j===count?width:-width):
    distance*progress((j+.5)/count);
  const lift=Math.sin(Math.PI*p)**2*Math.min(28,distance/scale*.24);
  const swing=mark(k-1)+(mark(k+1)-mark(k-1))*smoothstep(.035,.965,p);
  const feet=[0,1].map(i=>{
    const active=i===k%2;
    return {x:from+direction*(active?swing:mark(k)),lift:active?lift:0,
      angle:active?Math.sin(p*2*Math.PI)*lift*.44:0};
  });
  if(direction<0)feet.reverse();
  const power=smoothstep(0,.75,u*count)*(1-smoothstep(count-.75,count,u*count));
  return {x,stride:{feet,count,phase:u*count,step:k,direction,power,
    swing:Math.cos(Math.PI*u*count)*power,lift}};
}
export type Stride=ReturnType<typeof walk>['stride'];
