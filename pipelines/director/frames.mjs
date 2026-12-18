import {writeFileSync} from 'node:fs';
import {story,current,validate} from './timeline.mjs';
import {page,ribbon} from './art.mjs';
import * as opening from '../../episodes/02-ep01-long/scenes/opening.mjs';
import * as explanation from '../../episodes/02-ep01-long/scenes/explain.mjs';
import * as proof from '../../episodes/02-ep01-long/scenes/proof.mjs';
import {pathToFileURL} from 'node:url';
const layouts={...opening,...explanation,...proof};
export function renderFrame(frame,width=1920){
 if(!Number.isInteger(frame)||frame<0||frame>=story.duration*story.fps)throw RangeError('Frame outside episode');
 const t=frame/story.fps,shot=current(story.shots,t);
 const art=layouts[shot.layout](t);
 return page(art+ribbon(t),undefined,width);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [dir,from,end,width]=process.argv.slice(2);
 validate(story,layouts);
 for(let i=+from;i<+end;i++){
   const svg=renderFrame(i,+width||1920);
   if(/NaN|undefined|Infinity/.test(svg))throw Error('Bad drawing at '+i);
   writeFileSync(dir+'/'+String(i-from).padStart(4,'0')+'.svg',svg);
 }
}
