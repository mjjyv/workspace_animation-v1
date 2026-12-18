import {compile} from '../pipelines/remotion/compiler.mjs';
import {view} from '../pipelines/remotion/pose.ts';
import {drawHost} from './fallow-host.mjs';
import {execFileSync} from 'node:child_process';
import {mkdirSync,mkdtempSync,writeFileSync,rmSync,renameSync} from 'node:fs';
const out='out/reviews/phase2';
const names=['salute','wonder','bow'],titles=['Vẫy tay','Nảy ý tưởng','Cúi chào'];
const gestures=names.map(name=>compile(`---
episode_id: gestures
title: Fallow
target_duration_sec: 4
voiceover_file: /episodes/01-ep01-short/vo.wav
---
## SCENE 01
**VO:** "Chào"
> @during [ACT:${name}]`,[{word:'Chào',start:.35,end:.8}]));
mkdirSync(out,{recursive:true});
const dir=mkdtempSync(out+'/demo-');
try{
  for(let i=0;i<216;i++){
   const art=gestures.map((t,j)=>{
    const f=i,v=view(t,f);
    const x=360+j*600;
    return `<g transform="translate(${x} 0)">
    <rect x="-286" y="164" width="572" height="842" rx="28" fill="#fff" stroke="#dce5e6" stroke-width="2"/>
    <text y="244" font-size="44" font-weight="900">${titles[j]}</text>
    <g transform="translate(-376 24)">${drawHost(v,f)}</g>
    <text y="933" fill="#178379" font-size="32" font-weight="700">[ACT:${names[j]}]</text>
    <rect x="-180" y="854" width="360" height="6" fill="#e7eded" rx="3"/>
    <rect x="-180" y="854" width="${360*Math.min(1,Math.max(0,(f-21)/(t.events[0].end-21)))}" height="6" fill="#e36548" rx="3"/></g>`;
   }).join('');
   writeFileSync(dir+'/'+String(i).padStart(4,'0')+'.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" font-family="Lato" fill="#213242" text-anchor="middle"><rect width="1920" height="1080" fill="#f8f9fa"/><text x="70" y="104" text-anchor="start" font-weight="900" font-size="50">Fallow</text><text x="1850" y="100" text-anchor="end" font-weight="700" font-size="32" fill="#49676b">Thư viện chuyển động  /  03 cử chỉ</text>${art}</svg>`);
  }

  execFileSync('ffmpeg',['-nostdin','-loglevel','error','-framerate','60','-i',dir+'/%04d.svg',
    '-c:v','libx264','-threads','3','-pix_fmt','yuv420p','-crf','16','-movflags','+faststart',dir+'/gestures.mp4'],{stdio:'inherit'});
  renameSync(dir+'/gestures.mp4',out+'/gestures.mp4');
  console.log(out+'/gestures.mp4');
}finally{rmSync(dir,{recursive:true,force:true});}
