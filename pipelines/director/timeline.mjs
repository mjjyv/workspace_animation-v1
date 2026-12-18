// Absolute seconds drive pictures, chapters, audio review and poster selection.
import {readFileSync} from 'node:fs';
export const story=JSON.parse(readFileSync(new URL('../../episodes/02-ep01-long/story.json',import.meta.url)));
export const words=JSON.parse(readFileSync(new URL('../../episodes/02-ep01-long/words.json',import.meta.url)));
export function validate(s,layouts){
 if(s.fps!==60||!Number.isSafeInteger(s.duration*s.fps)||!(s.duration>0))throw Error('Invalid duration or fps');
 for(const track of [s.chapters,s.shots]){
   if(track[0]?.at!==0)throw Error('Track must begin at zero');
   for(let i=0;i<track.length;i++){
     const cue=track[i],end=track[i+1]?.at??s.duration;
     if(!(cue.at<end&&Math.abs(cue.at*s.fps-Math.round(cue.at*s.fps))<1e-6&&cue.title))throw Error('Bad cue '+i);
     if(track===s.shots&&(!Object.hasOwn(layouts,cue.layout)||!cue.role||!cue.focus||!(cue.poster>=cue.at&&cue.poster<end)))throw Error('Bad shot '+i);
   }
 }
}
export const current=(items,t)=>items.findLast(item=>item.at<=t)??items[0];
export const chapterRanges=s=>s.chapters.map((c,i)=>({...c,start:Math.round(c.at*s.fps),end:Math.round((s.chapters[i+1]?.at??s.duration)*s.fps)}));
export function atWord(phrase,after=0){
 const tokens=phrase.toLowerCase().split(' ');
 const match=words.find((w,i)=>w.start_s>=after&&tokens.every((token,j)=>words[i+j]?.text.toLowerCase().replace(/[.,?!:]/g,'')===token));
 if(!match)throw Error('Missing voice anchor '+phrase);
 return Math.round(match.start_s*story.fps)/story.fps;
}
export function probability(n){
 if(!Number.isInteger(n)||n<1||n>365)throw RangeError('Group size must fit the calendar');
 let distinct=1;
 for(let i=1;i<n;i++)distinct*=(365-i)/365;
 return {distinct,match:1-distinct,pairs:n*(n-1)/2};
}
export const percent=x=>(100*x).toFixed(1).replace('.',',')+'%';

// Sample the same easing on the frame grid for animation and sound.
export function spokeCount(t){
 const u=Math.min(1,Math.max(0,(t-32.44)/3.65));
 return 22*u*u*(3-2*u);
}
export const landings=Array.from({length:22},(_,i)=>{
 let frame=Math.floor(32.44*story.fps);
 while(spokeCount(frame/story.fps)<i+1)frame++;
 return frame/story.fps;
});
