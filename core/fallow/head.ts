/** Local vector interpretation of references/fallow-fix.png. Origin = centre of the skull.
 * The lower fracture and the open upper ring stay fixed as the eyes move.
 */
export function headArt(blink=1,look=0,_thought=0,variant:'mime'|'seal'|'paper'='mime',audience=0,surprise=0,smile=0) {
  const ink='#1c2b38',ice='#f5f7f6',paper=variant==='paper',base=paper?ice:ink,mark=paper?ink:ice;
  const y=1+look*4+audience*3;
  return `<g stroke="none" fill="${base}">
   <circle r="72" stroke="${ink}" stroke-width="5"/>
   <path d="M-68 1 A68 68 0 0 1 41 -54 M55 -39 A68 68 0 0 1 67 13" fill="none" stroke="${mark}" stroke-width="2.8"/>
   <g fill="${mark}">
    <path d="M-68 5 L-55 10 L-48 26 L-38 29 L-26 51 L-29 37 L-21 39 L-15 45 L2 49 L18 66 A68.4 68.4 0 0 1 -68 5Z"/>
    <path d="M-51 12 L-31 17 L-23 23 L-14 23 L-7 27 L12 33 L-14 41 L-19 36 L-31 33 L-36 26 L-46 23Z"/>
    <path d="M-7 43 L16 35 Q20 34 21 30 L28 29 L33 23 L40 22 L48 17 L66 18 A68.4 68.4 0 0 1 22 65 L4 46Z"/>
    <path d="M-40 10 Q-37 -10 -15 -6 Q4 -2 7 -16 Q9 -27 20 -24 Q32 -21 28 -30 Q24 -39 36 -44 Q57 -53 44 -70 C60 -64 61 -46 46 -38 Q36 -33 42 -26 C48 -16 38 -10 29 -11 Q19 -13 17 -6 Q13 11 -13 4 Q-31 -3 -40 10Z" stroke="${base}" stroke-width="1.6"/>
   </g>
   ${variant==='seal'?'':`<g fill="${mark}" opacity="${1-smile}" stroke="${base}" stroke-width="${audience*5}" paint-order="stroke fill"><ellipse cx="${28-audience*10}" cy="${y+2}" rx="4.6" ry="${(8.6+2*surprise)*blink}"/><ellipse cx="${52-audience*10}" cy="${y}" rx="4.2" ry="${(8.1+2*surprise)*blink}"/></g>
   ${smile>0?`<g opacity="${smile}" stroke-linecap="round" fill="none"><path d="M12 8q6 -11 12 0M36 7q6 -11 12 0" stroke="${base}" stroke-width="10"/><path d="M12 8q6 -11 12 0M36 7q6 -11 12 0" stroke="${mark}" stroke-width="4.5"/></g>`:''}
`}
  </g>`;
}

export function faceArt(e:import('./expression.ts').Expression){
  return headArt(e.blink,e.look,e.think,'mime',e.audience,e.surprise,e.smile);
}
