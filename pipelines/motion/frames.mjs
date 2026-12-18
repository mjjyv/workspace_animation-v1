import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {render,settings,catalog} from './stage.mjs';
const [folder,mode='samples',which,configuration]=process.argv.slice(2);
const config=configuration?JSON.parse(readFileSync(configuration,'utf8')):{};
mkdirSync(folder,{recursive:true});
for(const item of catalog){
 const {id,slug,poster}=item;
 if(which&&Number(which)!==id)continue;
 const o=settings(config[slug]),frames=Math.round(360/o.speed);
 const times=mode==='samples'?[.1,1.22,2.35,3.56,4.82,5.84]:mode==='poster'?[poster]:
   Array.from({length:frames},(_,f)=>f*6/frames);
 for(const [n,t] of times.entries()){
   const svg=render(id,t,o,mode==='samples'?480:1920);
   if(/NaN|Infinity|undefined/.test(svg))throw Error(slug+' at '+t);
   writeFileSync(folder+'/'+(mode==='frames'?'':slug+'-')+String(n).padStart(4,'0')+'.svg',svg);
 }
}
