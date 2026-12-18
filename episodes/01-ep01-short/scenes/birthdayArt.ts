const ink='#213242',sea='#178379',red='#e36548',paper='#fffdf8';
export function face(i:number){

 const hue=[sea,red,ink,'#769894'][i%4], hair=[
 'M-34 -4Q-47 -45 1 -45 Q44 -46 34 -3L24 -20 Q-15 -9 -21 -21Z',
 'M-34 5Q-54 -16 -36 -34Q-37 -50 -17 -47 Q0 -63 13 -46Q45 -52 41 -27Q51 -9 33 -1Q24 -15 22 -27Q1 -13 -22 -18Z',
 'M-34 -2Q-43 -52 -2 -44Q-9 -59 13 -53Q19 -50 17 -43Q44 -33 33 -2L21 -28Q-3 -12 -28 -15Z',
 'M-35 12Q-56 -44 -3 -47Q44 -52 38 16L27 4L24 -14Q-8 -12 -19 -32L-26 -4Z'][i%4];
 return `<g transform="rotate(${[0,-5,4,-2,3][i%5]})" stroke="${ink}" stroke-width="4">
 <path d="M-50 70 Q-45 33 0 32Q44 32 50 70Z" fill="${i%3===0?hue:'#e1eeeb'}"/>
 <path d="M-12 24L-11 40Q0 56 11 40L12 24" fill="${paper}"/>
 <circle r="35" fill="${i%5===0?'#f5d2bf':paper}"/><path d="${hair}" fill="${i%3===1?sea:ink}"/>
 <path d="M-13 -1v4M13 -1v4M-8 15q8 ${i%3===1?2:8} 16 -1" fill="none"/>
 ${i%4===2?'<g fill="none" stroke-width="3"><circle cx="-14" cy="1" r="11"/><circle cx="14" cy="1" r="11"/><path d="M-3 0h6"/></g>':''}
 </g>`;
}
export function date(x:number,angle:number,color:string,mon:string){
 return `<g transform="translate(${x} 360) rotate(${angle})">
 <rect x="-188" y="-146" width="400" height="387" rx="32" fill="#d7e2e0"/>
 <rect x="-201" y="-161" width="400" height="387" rx="32" fill="${paper}" stroke="${ink}" stroke-width="6"/>
 <path d="M-201 -66V-128Q-201 -161 -168 -161H166Q199 -161 199 -128V-66Z" fill="${color}" stroke="${ink}" stroke-width="6"/>
 <path d="M-122 -188v49M122 -188v49" stroke="${ink}" stroke-width="17"/>
 <text x="0" y="-95" font-size="41" font-weight="900" text-anchor="middle" fill="white">THÁNG 6</text>
 <text y="116" font-size="182" font-weight="900" text-anchor="middle">17</text>
 <text y="189" font-size="33" fill="${color}" font-weight="700" text-anchor="middle">${mon}</text></g>`;
}
