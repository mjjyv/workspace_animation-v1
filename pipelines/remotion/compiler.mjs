import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';
import {place,safeAnchor,bounds,center,overlaps,canvasPage,canvasSize,chartGeometry,hostScale} from './layout.ts';
export const read=p=>fs.readFileSync(p,'utf8');
export const json=p=>JSON.parse(read(p));
const regPath=name=>'specs/registries/'+name;
export const actions=json(regPath('actions_registry.json')).actions;
export const presets=json(regPath('motion_presets.json')).presets;
export const {sfx,global_audio_rules:audioRules}=json(regPath('sfx_registry.json'));
const rate=60;
const frame=sec=>Math.round(sec*rate);
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
const pageKey=b=>{const p=canvasPage(b);return p.px+','+p.py};
export function fileFor(p){
  check(typeof p==='string'&&/^\/(assets|episodes)\/[\p{L}\d_./ -]+$/u.test(p)&&!p.includes('..'),'Đường dẫn không an toàn: '+p);
  const f=path.resolve('public','.'+p);
  check(fs.existsSync(f)&&fs.statSync(f).isFile()&&fs.realpathSync(f).startsWith(fs.realpathSync('public')+path.sep),'Thiếu tệp hoặc sai thư mục: '+p);
  return f;
}
export function checkRegistry(){
  for(const [id,a] of Object.entries(actions)){
    check(!a.default_sfx||Object.hasOwn(sfx,a.default_sfx),id+' thiếu SFX');
    check(!a.motion_preset||Object.hasOwn(presets,a.motion_preset),id+' thiếu MOT');
    check(a.duration_ms>0||['distance_based','sync_to_char_count'].includes(a.duration_mode),id+' sai thời lượng');
  }
  for(const [key,v] of Object.entries(sfx)){
    check(v.gain_db<=audioRules.max_sfx_ceiling_db&&v.low_pass_hz>0&&v.pitch_variance>=0,key+' sai cấu hình');
    fileFor(v.file);
  }
}
const norm=s=>s.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
const tokens=s=>s.split(/\s+/).map(norm).filter(Boolean);
export function wordsOf(raw){
  const src=Array.isArray(raw)?raw:raw.word_segments??raw.segments?.flatMap(s=>s.words);
  check(Array.isArray(src)&&src.length,'Thiếu word timestamps');
  let prev=-1;
  return src.map((w,i)=>{
    const word=norm(w.word??w.text??w.w??'');
    const start=w.start??w.start_s??w.s,end=w.end??w.e??(start+w.dur_s);
    check(word&&Number.isFinite(start)&&Number.isFinite(end)&&start>=prev&&start>=0&&end>start,'Mốc từ không hợp lệ #'+i);
    prev=start;return {word,start,end};
  });
}
export function loadEpisode(id){
  check(/^[A-Za-z0-9_-]+$/.test(id),'Sai mã tập');
  const dir='episodes/'+id;
  return compile(read(dir+'/episode_script.md'),json(dir+'/word_timestamps.json'),fs.existsSync(dir+'/regions.json')?json(dir+'/regions.json'):{},id);
}
export function compile(md,raw,regions={},expected){
  checkRegistry();
  const text=md.replaceAll('\r','');
  const header=/^---\n([\s\S]*?)\n---(?:\n|$)/.exec(text);
  check(header,'Thiếu YAML đầu tập');
  const meta=yaml.load(header[1],{schema:yaml.JSON_SCHEMA});
  check(/^[\w-]+$/.test(meta.episode_id??'')&&(!expected||meta.episode_id===expected),'Sai episode_id');
  check(Number.isFinite(meta.target_duration_sec)&&meta.target_duration_sec>0,'Sai thời lượng');
  fileFor(meta.voiceover_file); if(meta.bgm_track)fileFor(meta.bgm_track);
  check(typeof meta.title==='string'&&meta.title.trim(),'Thiếu tiêu đề');
  const aspect=meta.aspect==='9:16'||meta.resolution==='1080x1920'?'9:16':'16:9';
  const {width:canvasW,height:canvasH}=canvasSize(aspect);
  const pageOf=b=>canvasPage(b,aspect);
  const pageKeyLocal=b=>{const p=pageOf(b);return p.px+','+p.py};
  const defaultRoot=aspect==='9:16'?{x:320,y:1460}:{x:335,y:776};
  const words=wordsOf(raw),objects={},layout={},objSize={},events=[],lines=[],cues=[];
  const totalFrames=frame(meta.target_duration_sec);
  check(words.at(-1).end<=meta.target_duration_sec,'Lời dài hơn tập');
  let current=[],wordIdx=0,cursor=0,actCursor=0,camCursor=0,lastStart=-1,lastActStart=-999,lastCamStart=-999;
  let scene='',active=[],root={...defaultRoot},row=0,zoom=1,curPage={px:0,py:0},seatedOn=null;
  const verify=(pass,msg)=>check(pass,'Dòng '+row+' · '+msg);
  const allowed=['image','kinetic_text','react_table','manim_alpha','chart','video','gif'];
  function target(name){
    const [id,...parts]=name.split('.'),sub=parts.join('.');
    verify(active.includes(id),'Mục tiêu chưa hiển thị: '+name);
    const obj=objects[id],b=layout[id];
    if(!sub||sub==='center')return b;
    if(['left_edge','top_edge','bottom_edge','right_edge'].includes(sub)){
      const c=center(b);
      return {x:sub==='left_edge'?b.x:sub==='right_edge'?b.x+b.w:c.x,y:sub==='top_edge'?b.y:sub==='bottom_edge'?b.y+b.h:c.y,w:0,h:0};
    }
    verify(Object.hasOwn(obj.regions,sub),'Không có vùng '+name);
    return bounds(b,obj.regions[sub]);
  }
  function sound(key,at,duration,line){
    if(!key||key==='SFX:NONE')return;
    verify(Object.hasOwn(sfx,key),'SFX không hợp lệ '+key);
    const def=sfx[key],amt=Math.min(.05,def.pitch_variance);
    const pitch=1+amt*Math.sin((at+1)*14.27+cues.length*37);
    cues.push({key,frame:at,sample:at*800,duration,pitch,file:def.file,gain:def.gain_db,lowpass:def.low_pass_hz,sync:def.sync_to_duration,line});
  }
  const standScaleFor=box=>{
    if(meta.staging==='birthday')return 1;
    if(aspect==='9:16')return 0.85;
    const pk=pageKeyLocal(box);
    const hasHero=active.some(k=>pageKeyLocal(layout[k])===pk&&(layout[k].w>1080||objSize[k]==='hero'))||box.w>1080;
    return hasHero?0.80:1;
  };
  for(const rawLine of text.split('\n')){
    row++;const rawTrim=rawLine.trim();const line=/^\*\(.*(?:\)\*|\)\.\*)$/.test(rawTrim)?'':rawTrim.replace(/\*\([^)]*\)(?:\.\*|\*)/g,'').trim();
    if(/^\|\s*`/.test(line)){
      const [id,type,src,declared='']=line.slice(1,-1).split('|').map(x=>x.replaceAll('`','').trim());
      verify(/^[A-Za-z_]\w*$/.test(id)&&!(id in Object.prototype)&&allowed.includes(type),'OBJ sai hoặc trùng '+id);
      const obj={id,type,source:src.replace(/^"|"$/g,''),regions:{...regions[id]}};
      if(type!=='kinetic_text'){
        const file=fileFor(src);
        if(type==='react_table'||type==='chart'){
          const parsed=json(file);
          if(Array.isArray(parsed)){
            verify(parsed.length&&parsed.every(r=>Array.isArray(r)&&r.length===parsed[0].length&&r.length>0&&r.every(c=>['string','number'].includes(typeof c))),'Bảng phải là ma trận');
            obj.rows=parsed;
            parsed.forEach((r,i)=>r.forEach((_,j)=>obj.regions['row'+(i+1)+'.col'+(j+1)]=[j/r.length,i/parsed.length,1/r.length,1/parsed.length]));
          }else{
            verify(type==='chart'&&parsed&&typeof parsed==='object'&&parsed.kind==='bar'&&Array.isArray(parsed.series)&&parsed.series.length>0&&parsed.series.every(s=>s&&typeof s.id==='string'&&typeof s.label==='string'&&Number.isFinite(s.value)),'Biểu đồ phải là ma trận hoặc bar chart hợp lệ');
            obj.chart=parsed;
            obj.regions={...chartGeometry(parsed).regions,...obj.regions};
          }
        }else if(type==='gif'){
          const side=file.replace(/\.gif$/i,'.mp4');
          if(side!==file&&fs.existsSync(side))obj.playSource=obj.source.replace(/\.gif$/i,'.mp4');
        }
      }
      for(const [key,r] of Object.entries(obj.regions))verify(Array.isArray(r)&&r.length===4&&r.every(x=>Number.isFinite(x)&&x>=0)&&r[2]>0&&r[3]>0&&r[0]+r[2]<=1.00001&&r[1]+r[3]<=1.00001,'Vùng sai '+key);
      for(const key of declared.split(',').map(x=>x.trim()).filter(Boolean))verify(['center','top_edge','bottom_edge','left_edge','right_edge','-'].includes(key)||Object.hasOwn(obj.regions,key),'Thiếu hình học '+id+'.'+key);
      objects[id]=obj;continue;
    }
    if(line.startsWith('## SCENE')){verify(zoom===1,'Thiếu CAM:reset trước cảnh mới');scene=line.slice(3);continue}
    if(line.startsWith('**VO:**')){
      const sentence=line.slice(7).trim().replace(/^["“]|["”]$/g,'');
      const ts=tokens(sentence);current=words.slice(wordIdx,wordIdx+ts.length);
      verify(ts.length&&ts.every((x,i)=>x===current[i]?.word),'Lời không khớp timestamp từ #'+wordIdx);
      wordIdx+=ts.length;lines.push({sentence,start:frame(current[0].start),end:frame(current.at(-1).end),scene});
      continue;
    }
    if(!line.startsWith('>')){verify(!/\[(OBJ|ACT|SFX|CAM):/.test(line),'Lệnh phải bắt đầu bằng >');continue}
    verify(current.length,'Thiếu VO trước lệnh');
    verify((line.match(/@during|\{@[^}]+\}/g)??[]).length<=1,'Chỉ dùng một neo mỗi dòng');
    const tags=[...line.matchAll(/\[(OBJ|ACT|CAM|SFX):([^\]]+)\]/g)].map(m=>[m[1],m[2].trim()]);
    verify(tags.length&&!line.replace(/\[(OBJ|ACT|CAM|SFX):[^\]]+\]/g,'').replace(/\{@[^}]+\}|@during|\*\(.*\)\*|^>/g,'').trim(),'Cú pháp thẻ sai');
    const group=k=>tags.filter(t=>t[0]===k).map(t=>t[1]);
    const objs=group('OBJ'),acts=group('ACT'),cams=group('CAM'),fx=group('SFX');
    const anchor=line.match(/\{@([^}]+)\}/);
    const hasDuring=line.includes('@during');
    let start=frame(current.at(-1).end);
    if(anchor){
      const seq=tokens(anchor[1]);
      const hits=current.filter((_,i)=>seq.every((w,j)=>current[i+j]?.word===w));
      verify(seq.length&&hits.length===1,'Cụm từ thiếu hoặc mơ hồ: '+anchor[1]);
      start=frame(hits[0].start);
    }else if(hasDuring)start=frame(current[0].start);
    else if(!line.startsWith('> [')&&line.includes('@'))verify(false,'Neo không hợp lệ');
    const last=lines.at(-1);
    if(last.used&&!anchor&&!hasDuring)start=cursor;
    else{
      verify(start>=lastStart,'Lệnh chồng thời gian với dòng trước');
      if(acts.length)verify(lastActStart<0||start>=lastActStart+6,'Lệnh chồng thời gian với dòng trước');
      if(cams.length)verify(lastCamStart<0||start>=lastCamStart+6,'Lệnh chồng thời gian với dòng trước');
      if(!acts.length&&!cams.length)verify(start>=cursor,'Lệnh chồng thời gian với dòng trước');
    }
    last.used=true;lastStart=Math.max(lastStart,start);
    verify(cams.length<=1&&fx.length<=1&&acts.length<=2,'Quá nhiều lệnh cùng kênh');
    verify(acts.length<2||(acts[0].startsWith('sit_on ')&&/^(point_to|underline_highlight|circle_highlight) /.test(acts[1])),'Xung đột hai tư thế');
    const add=(kind,name,duration,extra={})=>{
      verify(duration>0&&start+duration<=totalFrames,'Sự kiện vượt thời lượng '+name);
      const e={kind,name,start,end:start+duration,line:row,scene,...extra};events.push(e);
      cursor=Math.max(cursor,e.end);
      if(kind==='ACT'){actCursor=Math.max(actCursor,e.end);lastActStart=Math.max(lastActStart,start)}
      if(kind==='CAM'){camCursor=Math.max(camCursor,e.end);lastCamStart=Math.max(lastCamStart,start)}
      return e;
    };
    for(const entry of objs){
      const [id,...params]=entry.split('|').map(x=>x.trim());
      verify(/^[a-zA-Z_]\w*$/.test(id)&&!(id in Object.prototype)&&!active.includes(id),'OBJ sai hoặc đã có trên bảng: '+id);
      const opts={};
      for(const p of params){
        const m=/^(pos|text|behind|state|radius|loop|size)=(.+)$/.exec(p);verify(m,'Thuộc tính OBJ sai');opts[m[1]]=m[2].replace(/^"|"$/g,'');
      }
      if(opts.size!==undefined)verify(['hero','large','compact'].includes(opts.size),'size sai: '+opts.size);
      if(!Object.hasOwn(objects,id)&&opts.text)objects[id]={id,type:'kinetic_text',source:opts.text,regions:{}};
      verify(Object.hasOwn(objects,id),'OBJ chưa khai báo: '+id);
      const obj=objects[id];
      verify(!opts.text||obj.type==='kinetic_text','text chỉ dùng cho kinetic_text');
      if(opts.radius!==undefined)verify(Number.isFinite(Number(opts.radius))&&Number(opts.radius)>=0,'radius sai');
      const pos=opts.pos??'center';
      const box=place(pos,obj.type,layout,opts.size,aspect);
      const refMatch=/^(right_of|left_of)\((\w+)\)$/.exec(pos);
      const page=refMatch?pageOf(layout[refMatch[2]]):pageOf(box);
      if(obj.type==='react_table'&&!opts.size&&aspect==='16:9'){box.h=480;box.y=page.py+395}
      if(obj.type==='kinetic_text')verify((opts.text??obj.source).length>0,'Thiếu chữ');
      const pageMin=page.px,pageMax=page.px+canvasW;
      const wideRef=refMatch&&layout[refMatch[2]].w>=1100;
      const edgePad=wideRef?20:aspect==='9:16'?36:40,minRoom=wideRef?280:320;
      if(box.x<pageMin||box.x+box.w>pageMax){
        const room=box.x<pageMin?box.x+box.w-(pageMin+edgePad):(pageMax-edgePad)-box.x;
        verify(room>=minRoom&&(obj.type==='kinetic_text'||!!refMatch),'Không đủ chỗ cho OBJ, hãy dọn bảng');
        if(obj.type==='image'){
          const ratio=room/box.w,oldH=box.h;
          box.h=Math.round(oldH*ratio);
          box.y=Math.round(box.y+(oldH-box.h)/2);
        }
        box.w=room;if(box.x<pageMin)box.x=pageMin+edgePad;
      }
      const pk=pageKeyLocal(box);
      const samePage=active.filter(k=>pageKeyLocal(layout[k])===pk);
      verify(samePage.length<2&&!samePage.some(k=>overlaps(layout[k],box,0)),'Quá hai khối hoặc nội dung chồng nhau');
      active.push(id);layout[id]=box;if(opts.size)objSize[id]=opts.size;curPage=pageOf(box);
      add('OBJ',id,1,{
        box,text:opts.text??obj.source,behind:opts.behind==='true',
        ...(opts.state?{state:opts.state}:{}),
        ...(opts.radius!==undefined?{radius:Number(opts.radius)}:{}),
        ...(opts.loop!==undefined?{loop:opts.loop==='true'}:{}),
        ...(opts.size?{size:opts.size}:{}),
      });
    }
    for(const entry of cams){
      const [cmdPart,...camParams]=entry.split('|').map(x=>x.trim());
      const m=/^(zoom_in|zoom_out|reset|pan_to)(?:\s*->\s*([\w.]+))?$/.exec(cmdPart);verify(m,'CAM sai '+entry);
      let explicitZoom;
      for(const p of camParams){
        const zm=/^zoom=([+-]?\d+(?:\.\d+)?)$/.exec(p);verify(zm,'CAM tham số sai: '+p);
        explicitZoom=Number(zm[1]);verify(Number.isFinite(explicitZoom)&&explicitZoom>0,'Zoom không hợp lệ');
      }
      const [,name,id]=m;
      const isAll=name==='zoom_out'&&id==='ALL';
      verify(id||['reset','zoom_out'].includes(name),'CAM thiếu mục tiêu');
      const b=id&&!isAll?target(id):null;
      zoom=name==='zoom_in'?(explicitZoom!==undefined?Math.min(2.5,Math.max(1.1,explicitZoom)):Math.min(2.5,Math.max(1.1,610/Math.max(1,b.w)))):name==='pan_to'?zoom:1;
      let camBox=b;
      if(name==='zoom_out'&&!b&&(curPage.px!==0||curPage.py!==0))camBox={x:curPage.px,y:curPage.py,w:canvasW,h:canvasH};
      if(name==='reset'&&active.some(k=>pageKeyLocal(layout[k])===curPage.px+','+curPage.py)&&(curPage.px!==0||curPage.py!==0))camBox={x:curPage.px,y:curPage.py,w:canvasW,h:canvasH};
      const camExtra={};
      if(name==='pan_to'&&b){
        curPage=pageOf(b);
        if(zoom===1)camBox={x:curPage.px,y:curPage.py,w:canvasW,h:canvasH};
        if(Math.abs(center(b).x-root.x)>(aspect==='9:16'?520:900)){
          const objId=id.split('.')[0],parent=layout[objId],from=root;
          const gap=objects[objId].type==='video'?65:objects[objId].type==='gif'?50:63;
          root=safeAnchor(parent,active.map(k=>layout[k]),false,root.x>center(parent).x?'right':'left',gap,standScaleFor(parent),0.23,aspect);
          seatedOn=null;
          camExtra.from=from;camExtra.root=root;camExtra.parent=parent;
        }
      }
      add('CAM',name,frame(presets['MOT:camera_glide'].default_duration_ms/1000),{target:id,box:camBox,zoom,motion:'MOT:camera_glide',...camExtra});
    }
    let used=false;
    for(const entry of acts){
      const [cmdPart,...actParams]=entry.split('|').map(x=>x.trim());
      const m=/^(\w+)(?:\s*->\s*([\w.]+))?$/.exec(cmdPart);verify(m,'ACT sai');
      let actScale;
      for(const p of actParams){
        const sm=/^scale=([+-]?\d+(?:\.\d+)?)$/.exec(p);verify(sm,'ACT tham số sai: '+p);
        actScale=Number(sm[1]);verify(Number.isFinite(actScale)&&actScale>=0.35&&actScale<=1.5,'scale không hợp lệ');
      }
      const [,name,id]=m,a=actions['ACT:'+name];verify(a,'ACT lạ '+name);
      const sweep=name==='sweep_clear',walk=name==='walk_to'&&id==='center';
      verify(sweep?id==='ALL':a.category==='reaction'?!id:!!id,'Mục tiêu sai '+entry);
      const box=id&&!sweep&&!walk?target(id):null;
      const objId=id?id.split('.')[0]:'';
      const sub=id&&id.includes('.')?id.split('.').slice(1).join('.'):'';
      const parent=box?layout[objId]:null;
      const from=root;
      if(walk){verify(!active.some(k=>pageKeyLocal(layout[k])==='0,0'),'center đang có nội dung');root={x:canvasW/2,y:defaultRoot.y};seatedOn=null;curPage={px:0,py:0}}
      else if(parent&&!(acts.length===2&&name!=='sit_on')){
        if(name==='type_text')verify(objects[objId].type==='kinetic_text','type_text cần chữ');
        if(name==='sit_on'){
          verify(objects[objId].type!=='kinetic_text','Không ngồi lên chữ');
          const sc=actScale??Math.min(0.70,hostScale(zoom));
          const seatRatio=objects[objId].type==='react_table'&&objSize[objId]==='hero'?0.85:0.23;
          if(!sub||sub==='top_edge'){
            root=safeAnchor(parent,active.map(k=>layout[k]),true,root.x>center(parent).x?'right':'left',63,sc,seatRatio,aspect);
            verify(root.y===parent.y-30,'Thiếu khoảng trống để ngồi, cần dời vật thể');
          }else{
            const cand={x:box.x+box.w/2,y:box.y};
            const {px,py}=pageOf(parent);
            const body={x:cand.x-112*sc,y:cand.y-289*sc,w:224*sc,h:289*sc};
            const others=active.filter(k=>k!==objId).map(k=>layout[k]);
            verify(body.x>=px+12&&body.x+body.w<=px+canvasW-12&&body.y>=py+12&&body.y+body.h<=py+canvasH-12&&!others.some(o=>overlaps(body,o)),'Thiếu khoảng trống để ngồi, cần dời vật thể');
            root=cand;
          }
          seatedOn=objId;
        }else if(seatedOn===objId&&['point_to','circle_highlight','underline_highlight','press_play','pause_frame'].includes(name)){
          // Stay seated on the same object while pointing or highlighting a sub-region.
        }else{
          seatedOn=null;
          const gap=objects[objId].type==='video'?65:objects[objId].type==='gif'?50:63;
          const sc=actScale??standScaleFor(parent);
          root=safeAnchor(parent,active.map(k=>layout[k]),false,root.x>center(parent).x?'right':'left',gap,sc,0.23,aspect);
        }
        curPage=pageOf(parent);
      }
      if(sweep&&(curPage.px!==0||curPage.py!==0)){root={...defaultRoot};curPage={px:0,py:0}}
      const duration=a.duration_ms?frame(a.duration_ms/1000):name==='walk_to'?Math.max(1,frame(Math.hypot(root.x-from.x,root.y-from.y)/presets[a.motion_preset].speed_px_per_sec)):
        Math.max(12,[...events.findLast(e=>e.kind==='OBJ'&&e.name===id)?.text??''].length*4);
      const e=add('ACT',name,duration,{target:id,box,parent,from,root,motion:a.motion_preset,state:a.rive_state,trigger:a.rive_trigger,post:a.post_state,...(a.side_effect?{sideEffect:a.side_effect}:{}),...(actScale!==undefined?{scale:actScale}:{})});
      const override=fx.length&&entry===acts.at(-1);
      const key=override?'SFX:'+fx[0]:a.default_sfx;
      used||=override;
      const beat=name==='paste_in'||name==='pull_slide'||name==='pop_gif'?.55:name==='sit_on'?.9:name==='point_to'||name==='press_play'||name==='pause_frame'?.6:0;
      const at=Math.round(duration*beat);
      e.sound=key;sound(key,start+at,duration-at,row);
      if(!override&&['walk_to','type_text'].includes(name)){
        for(let n=name==='walk_to'?22:6;n<duration;n+=name==='walk_to'?22:6)sound(key,start+n,duration-n,row);
      }
      if(sweep){active=[];for(const k in layout)delete layout[k];seatedOn=null}
    }
    if(!used&&fx.length)sound('SFX:'+fx[0],start,Math.max(1,cursor-start),row);
    if(!acts.length&&!cams.length&&!objs.length)add('SFX',fx[0],1);
  }
  check(zoom===1,'Thiếu CAM:reset cuối tập');
  check(wordIdx===words.length&&events.length,'Thiếu lệnh hoặc thừa timestamp');
  if(meta.staging==='birthday'){
    const names=events.map(e=>e.name);
    const expected=['people','paste_in','point_to','think_short','sweep_clear','dates','pull_heavy','zoom_in','circle_highlight','think_short','reset','sweep_clear','answer','type_text','underline_highlight','nod_proud'];
    check(lines.length===3&&names.join('|')===expected.join('|')&&events[12].text==='50,7%','Dàn cảnh birthday cần đúng ba nhịp và bộ đối tượng EP01. Bỏ staging để dùng bố cục chung.');
  }
  return {schema:'stick-figure/v2.1',meta,aspect,fps:rate,width:canvasW,height:canvasH,totalFrames,objects,lines,events,cues,presets};
}
