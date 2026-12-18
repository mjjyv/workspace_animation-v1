export {face} from '../../../core/fallow/portrait.ts';
const ink='#213242',paper='#fffdf8';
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
