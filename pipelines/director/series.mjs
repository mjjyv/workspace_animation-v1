// Reusable shots for narrated episodes. Only the shot's local clock drives its art.
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {current,validate} from './timeline.mjs';
import {page,host,rect,txt,line,dot,rep,put,rise,pop,group,star,I,T,R,W,L,B,green,sun} from './art.mjs';

const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const fit=(text,w,max)=>Math.min(max,w/(.62*[...String(text)].length||1));
const layouts={
  room(s,t){
    const text=s.value??s.focus;
    return rect(-325,-148,650,296,26,W,B,3)+
      put(0,0,pop(t,.2),txt(0,25,escape(text),fit(text,560,88),green))+
      line(-202,81,-202+404*rise(t,.52,.55),81,sun,10);
  },
  bars(s,t){
    const peak=Math.max(...s.values),step=600/s.values.length;
    return line(-300,145,300,145,I,3)+s.values.map((v,i)=>{
      const u=rise(t,.15+i*.12,.6),h=222*v/peak*u,x=-300+step*(i+.5);
      return rect(x-step*.29,145-h,step*.58,h,7,v===peak?R:T,'none')+
        txt(x,126-h,Math.round(v*u),fit(v,step*.8,30),I)+txt(x,179,escape(s.labels[i]),fit(s.labels[i],step*.9,22));
    }).join('');
  },
  network(s,t){
    const n=s.count,pts=Array.from({length:n},(_,i)=>[Math.sin(i*2*Math.PI/n)*180,-Math.cos(i*2*Math.PI/n)*180]);
    const edges=pts.flatMap((p,i)=>pts.slice(i+1).map(q=>[p,q]));
    const k=Math.floor(edges.length*rise(t,.28,Math.min(s.length*.65,3)));
    return edges.slice(0,k).map(([p,q],i)=>line(...p,...q,i===k-1?R:B,i===k-1?4:1.3)).join('')+
      pts.map(([x,y],i)=>dot(x,y,8,i?T:R,W,2)).join('')+
      rect(-86,-36,172,72,20,W,'none')+txt(0,12,k+' cặp',32,green);
  },
  orbit(s,t){
    const a=t*2*Math.PI/s.period;
    return rep(3,i=>dot(0,0,92+i*52,'none',B,2))+dot(0,0,52,sun,I,4)+
      rep(8,i=>group(0,0,line(0,-63,0,-73,R,4),1,i*45))+
      rep(14,i=>dot(Math.cos(a-i*.055)*196,Math.sin(a-i*.055)*196,6-i*.35,T))+
      group(196*Math.cos(a),196*Math.sin(a),dot(0,0,22,T,I,3)+dot(-6,-7,6,L)+
       dot(43*Math.cos(a*4),43*Math.sin(a*4),8,R))+
      star(-240,-120,.65,R)+star(249,100,.52,T);
  }
};
export function series(id){
  if(!/^[a-zA-Z0-9_-]+$/.test(id))throw Error('Bad episode id');
  const read=name=>JSON.parse(readFileSync('episodes/'+id+'/'+name+'.json'));
  const story=read('story'),words=read('words');
  if(story.id!==id||!story.title||!Array.isArray(words)||!words.length)throw Error('Missing story or words');
  validate(story,layouts);
  let last=-1;
  for(const w of words){
    if(typeof w.text!=='string'||!w.text.trim()||!Number.isFinite(w.start_s)||!Number.isFinite(w.dur_s)||
      w.start_s<0||w.start_s<last||w.dur_s<=0||w.start_s+w.dur_s>story.duration+.00001)throw Error('Bad voice cue');
    last=w.start_s;
  }
  for(const [i,s] of story.shots.entries()){
    s.length=(story.shots[i+1]?.at??story.duration)-s.at;
    if(s.layout==='bars'&&(!Array.isArray(s.values)||!Array.isArray(s.labels)||s.values.length!==s.labels.length||
       s.values.length<2||s.values.length>7||!s.values.every(v=>Number.isFinite(v)&&v>=0)||Math.max(...s.values)<=0))throw Error('Bad series');
    if(s.layout==='network'&&!(Number.isInteger(s.count)&&s.count>=2&&s.count<=32))throw Error('Bad network');
    if(s.layout==='orbit'&&!(Number.isFinite(s.period)&&s.period>=1))throw Error('Bad orbit');
    if(s.anchor!==undefined){
      const w=words[s.anchor];
      if(!Number.isInteger(s.anchor)||!w||w.start_s<s.at||w.start_s>=s.at+s.length)throw Error('Voice anchor outside shot');
    }
  }
  function renderFrame(f,width=1920){
    if(!Number.isInteger(f)||f<0||f>=story.duration*60)throw RangeError('Bad frame');
    const t=f/60,s=current(story.shots,t),u=t-s.at;
    const beat=s.anchor===undefined?.15:words[s.anchor].start_s-s.at;
    const keys=[[0,'watch'],[beat+.12,'think'],[beat+.39,s.layout==='orbit'?'high':'point'],
      [beat+1.08,'scan'],[beat+1.6,'yes']];
    const body=group(765,340,layouts[s.layout](s,Math.max(0,u-beat)),.97+.03*rise(u,beat,.5));
    return page(line(65,610,1135,610,B,4)+line(65,610,65+1070*t/story.duration,610,T,5)+
      txt(600,75,escape(s.title),fit(s.title,1020,39),I)+body+
      host(u,171,keys,{blinks:[.8,3.1,6.7],s:.85})+
      txt(765,575,escape(s.focus),fit(s.focus,700,24),green),'#f8f9fa',width);
  }
  return {story,renderFrame};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [id,dir,start,end]=process.argv.slice(2);
  const {renderFrame,story}=series(id);
  if(!dir)for(const s of story.shots)renderFrame(Math.round(s.at*60));
  for(let f=+start;f<+end;f++){
    const svg=renderFrame(f);
    if(/NaN|Infinity|undefined/.test(svg))throw Error('Invalid frame '+f);
    writeFileSync(dir+'/'+String(f-start).padStart(4,'0')+'.svg',svg);
  }
}
