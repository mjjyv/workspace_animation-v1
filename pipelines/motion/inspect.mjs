import {render,catalog} from './stage.mjs';
export function inspect(id){
 const samples=[];
 for(let n=0;n<360;n++){
   const text=render(id,n/60);
   const [points,...extra]=[...text.matchAll(/data-pose="([^"]+)"/g)];
   if(!points||extra.length||/NaN|undefined|Infinity|M44 -12l11 -4/.test(text))throw Error(id+' bad frame '+n);
   const p=points[1].split(' ').map(Number);
   samples.push(Array.from({length:8},(_,i)=>p.slice(i*2,i*2+2)));
 }
 const changes=Array.from({length:8},(_,i)=>samples.slice(1).map((p,n)=>[+Math.hypot(p[i][0]-samples[n][i][0],p[i][1]-samples[n][i][1]).toFixed(2),n+1]).sort(([a],[b])=>b-a)[0]);
 const xs=samples.map(p=>p[1][0]),ys=samples.map(p=>p[0][1]);
 return {id,travel:+(Math.max(...xs)-Math.min(...xs)).toFixed(1),minHeadY:Math.min(...ys),changes};
}
if(process.argv[1]?.endsWith('inspect.mjs'))for(const {id} of catalog)console.log(JSON.stringify(inspect(id)));
