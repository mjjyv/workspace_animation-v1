import {createHash} from 'node:crypto';
import fs from 'node:fs';
import {fileFor} from './compiler.mjs';
const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name)).flatMap(d=>d.isDirectory()?walk(dir+'/'+d.name):[dir+'/'+d.name]);
// The scene selection changes geometry even with identical events and assets.
export function pictureKey(t){
 const hash=createHash('sha256').update(JSON.stringify({...t,cues:null,meta:{title:t.meta.title,staging:t.meta.staging??'generic'}}));
 const files=['pnpm-lock.yaml',...walk('pipelines/remotion'),...walk('core/fallow'),...walk('public/fonts'),...Object.values(t.objects).filter(o=>o.type!=='kinetic_text').map(o=>fileFor(o.source))];
 for(const f of files)hash.update(fs.readFileSync(f));
 return hash.digest('hex');
}
