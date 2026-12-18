import {spawnSync} from 'node:child_process';
import {pictureKey} from './picture-key.mjs';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import os from 'node:os';
import {loadEpisode,sfx,checkRegistry,fileFor,read,json} from './compiler.mjs';
process.chdir(fileURLToPath(new URL('../..',import.meta.url)));
const [stage='all',id='01-ep01-short',frameArg]=process.argv.slice(2);
const run=(bin,args,quiet=false)=>{
 const dir=quiet?fs.mkdtempSync(os.tmpdir()+'/v2-'):null;
 const fd=quiet?fs.openSync(dir+'/stdout','w'):null;
 try{
   const r=spawnSync(bin,args,{stdio:['ignore',fd??'inherit','inherit'],env:{...process.env,CI:'1'}});
   if(r.error||r.status!==0)throw Error([bin,r.error?.message,r.signal,r.status].filter(Boolean).join(' '));
   return quiet?read(dir+'/stdout').trim():undefined;
 }finally{if(quiet){fs.closeSync(fd);fs.unlinkSync(dir+'/stdout');fs.rmdirSync(dir)}}
};
const probe=f=>JSON.parse(run('ffprobe',['-v','error','-show_streams','-show_format','-of','json',f],true));
const browser=()=>[process.env.BROWSER_EXECUTABLE,'/opt/brave.com/brave/brave','/usr/bin/chromium','/usr/bin/google-chrome'].find(p=>p&&fs.existsSync(p));
function doctor(){
 checkRegistry();
 for(const x of ['ffmpeg','ffprobe','python3','pnpm','node'])console.log(run(x,[x.includes('ff')?'-version':'--version'],true).split('\n')[0]);
 if(!browser())throw Error('Set BROWSER_EXECUTABLE');
 for(const n of ['Regular','Bold','Black'])fs.accessSync('public/fonts/Lato-'+n+'.ttf');
 const codecs=run('ffmpeg',['-hide_banner','-encoders'],true);
 for(const c of ['libx264','aac','prores_ks'])if(!codecs.includes(c))throw Error('Thiếu '+c);
 console.log('Browser',browser(),'·',Object.keys(sfx).length,'SFX · 3 font · CPU H.264 + AAC');
 run('node_modules/.bin/tsc',['--noEmit']);
}
function main(){
 if(stage==='doctor')return doctor();
 if(!['all','validate','compile','studio','still','preview','render','master','qa'].includes(stage))throw Error('Sai stage');
 const t=loadEpisode(id);
 run('python3',['core/qa/check-glyphs.py','--episode',id]);
 const audio=probe(fileFor(t.meta.voiceover_file)),audioSeconds=Number(audio.format.duration);
 if(!audio.streams.some(s=>s.codec_type==='audio'&&s.sample_rate==='48000')||!Number.isFinite(audioSeconds)||audioSeconds<t.lines.at(-1).end/t.fps-.02||audioSeconds>t.totalFrames/t.fps+.01)throw Error('Cần WAV 48 kHz khớp độ dài tập và timestamps');
 const dir='out/episodes/'+id;
 const cache='.cache/remotion/'+id;
 fs.mkdirSync(dir,{recursive:true});
 fs.mkdirSync(cache,{recursive:true});
 const saveAt=(base,name,data)=>{const p=base+'/'+name+'.json';fs.writeFileSync(p+'.tmp',JSON.stringify(data,null,2));fs.renameSync(p+'.tmp',p);return p};
 const save=(name,data)=>saveAt(dir,name,data);
 const lock=dir+'/.busy';
 fs.mkdirSync(lock);
 try{
 const props=save('props',{timeline:t,previewAudio:stage==='studio'});
 save('timeline_sync',{fps:t.fps,lines:t.lines,events:t.events,cues:t.cues});
 const key=pictureKey(t);
 console.log(id,t.totalFrames+' frames',t.events.length+' events',t.cues.length+' SFX',dir);
 if(['validate','compile'].includes(stage))return;
 const remotion=(cmd,args)=>{if(!browser())throw Error('Set BROWSER_EXECUTABLE');run('node_modules/.bin/remotion',[cmd,'pipelines/remotion/index.tsx',...args,'--props='+props,'--browser-executable='+browser(),'--log=error'])};
 if(stage==='studio')return remotion('studio',[]);
 if(stage==='still'){
   const n=Number(frameArg??166);
   if(!Number.isInteger(n)||n<0||n>=t.totalFrames)throw Error('Frame ngoài tập');
   return remotion('still',['Whiteboard',cache+'/frame-'+n+'.png','--frame='+n]);
 }
 const mov=cache+'/picture.mov',picMeta=cache+'/picture.json',master=dir+'/episode_final.mp4';
 if(['render','all','preview'].includes(stage)){
   const preview=stage==='preview';
   run('node_modules/.bin/tsc',['--noEmit']);
   const temp=cache+(preview?'/preview.tmp.mp4':'/picture.tmp.mov');
   remotion('render',['Whiteboard',temp,'--muted','--concurrency=3','--overwrite',...(preview?['--scale=0.5','--codec=h264','--crf=17']:['--image-format=png','--codec=prores','--prores-profile=standard'])]);
   const stream=probe(temp).streams[0];
   if(Number(stream.nb_frames)!==t.totalFrames||stream.width!==(preview?t.width/2:t.width)||stream.height!==(preview?t.height/2:t.height)||stream.r_frame_rate!=='60/1')throw Error('Sai picture');
   if(preview)return run('python3',['pipelines/remotion/master.py',dir,temp,'preview',cache]);
   fs.renameSync(temp,mov);saveAt(cache,'picture',{key,frames:t.totalFrames});
 }
 if(['all','master'].includes(stage)){
   if(!fs.existsSync(mov)||!fs.existsSync(picMeta)||json(picMeta).key!==key)throw Error('Hình cũ hoặc thiếu, chạy render');
   run('python3',['pipelines/remotion/master.py',dir,mov,'final',cache]);
 }
 if(stage==='qa'){
   run('python3',['pipelines/remotion/master.py',dir,master,'qa',cache]);
   run('python3',['core/qa/check-frame-edges.py','--input',master,'--timeline',dir+'/timeline_sync.json','--out',dir+'/edges.qa.json']);
 }
 }finally{fs.rmdirSync(lock)}
}
try{main()}catch(e){console.error(e.message);process.exitCode=1}
