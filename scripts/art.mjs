// Original vector plates for the birthday example. Coordinates follow the 1080 × 680 viewBox.
import {writeFileSync} from 'node:fs';
const ink='#213242',sea='#178379',red='#e36548',paper='#fffdf8';
function svg(id,content){
 writeFileSync('public/episodes/01-ep01-short/'+id+'.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 680" width="1080" height="680" fill="${ink}" stroke-linecap="round" stroke-linejoin="round" font-family="Lato, sans-serif">${content}</svg>`);
}
import {face,date} from '../episodes/01-ep01-short/scenes/birthdayArt.ts';
const faces=Array.from({length:23},(_,i)=>{
 const r=Math.floor(i/8), c=i%8, x=103+c*124+(r===2?62:0), y=230+163*r;
 return `<g transform="translate(${x} ${y})">${face(i)}</g>`;
}).join('');
svg('people',`<rect x="15" y="17" width="1058" height="654" rx="40" fill="#d9e7e5"/><rect x="5" y="5" width="1058" height="654" rx="40" fill="${paper}" stroke="${ink}" stroke-width="5"/>
 <path d="M54 123H1010" stroke="#cad8d7" stroke-width="3"/>
 <text x="58" y="90" font-size="61" font-weight="900">Một căn phòng</text>
 <rect x="718" y="27" width="297" height="78" rx="39" fill="${sea}"/>
 <text x="866" y="82" font-size="46" font-weight="900" text-anchor="middle" fill="white">23 người</text>${faces}`);
svg('dates',`<text x="540" y="86" text-anchor="middle" font-size="65" font-weight="900">Trùng ngày sinh?</text>
${date(276,-3,sea,'Bạn A')}${date(800,4,red,'Bạn B')}
<path d="M509 371h63m-63 29h63" stroke="${ink}" stroke-width="13"/>`);
