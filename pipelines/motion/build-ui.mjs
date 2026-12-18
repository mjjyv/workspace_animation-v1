import {createRequire} from 'node:module';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {catalog} from './stage.mjs';
const require=createRequire(import.meta.url);
const bin=require.resolve('esbuild/bin/esbuild',{paths:['node_modules/.pnpm','.']});
const dir='out/motion/';
mkdirSync(dir+'picture',{recursive:true});
const sounds=catalog.map(({slug})=>{
 const tmp=dir+'picture/'+slug+'.m4a';
 execFileSync('ffmpeg',['-nostdin','-loglevel','error','-y','-i',dir+'clips/'+slug+'.mp4','-vn','-c:a','copy','-movflags','+faststart',tmp],{stdio:'inherit'});
 return readFileSync(tmp).toString('base64');
});
execFileSync(bin,['pipelines/motion/workbench.mjs','--bundle','--minify','--outfile='+dir+'picture/player.js'],{stdio:'inherit'});
const code=readFileSync(dir+'picture/player.js','utf8');
writeFileSync(dir+'index.html',readFileSync('pipelines/motion/workbench.html','utf8').replace('/*APP*/',()=>`const SOUNDS=${JSON.stringify(sounds)};\n`+code));
