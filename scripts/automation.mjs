import {actions,presets,fileFor} from '../pipelines/remotion/compiler.mjs';
import {place,overlaps,safeAnchor} from '../pipelines/remotion/layout.ts';
import {measure,splitSpeech} from './speech.mjs';

const frame=s=>Math.round(s*60);
const duration=name=>frame(actions['ACT:'+name].duration_ms/1000);
const glide=frame(presets['MOT:camera_glide'].default_duration_ms/1000);
const digit='không một hai ba bốn năm sáu bảy tám chín'.split(' ');
function numberLabel(s){
  const numeric=s.match(/(?:âm\s+|[-−+])?\d+(?:[.,]\d+)*(?:\s*(?:%|người|phần trăm|giây|lần|năm))?/u);
  if(numeric)return numeric[0];
  const spoken=s.match(/(?:^|\s)((?:mười|(?:một|hai|ba|bốn|năm|sáu|bảy|tám|chín) mươi)(?: (?:mốt|tư|lăm|một|hai|ba|bốn|năm|sáu|bảy|tám|chín))?|không|một|hai|ba|bốn|năm|sáu|bảy|tám|chín)(?: phẩy (không|một|hai|ba|bốn|năm|sáu|bảy|tám|chín))? (người|phần trăm|giây|lần)(?=\s|[,.!?]|$)/u);
  if(!spoken)return '';
  const prefix=s.slice(0,spoken.index);
  if(/(?:trăm|nghìn|triệu|phẩy|mươi|tỷ|lẻ|linh)$/u.test(prefix))return '';
  const parts=spoken[1].split(' ');
  const unit=w=>({mốt:1,tư:4,lăm:5}[w]??digit.indexOf(w));
  const n=parts.length===1&&parts[0]!=='mười'?unit(parts[0]):
    (parts[0]==='mười'?10:unit(parts[0])*10)+Math.max(0,unit(parts.at(-1)));
  return (/(?:^|\s)âm$/u.test(prefix)?'−':'')+String(n)+(spoken[2]?','+unit(spoken[2]):'')+(spoken[3]==='phần trăm'?'%':' '+spoken[3]);
}

export function suggest(sentence){
  const s=sentence.normalize('NFC').toLowerCase();
  const number=numberLabel(s);
  const intent=/\?|bao nhiêu|tại sao|vì sao|thế nào|có phải/u.test(s)?'question':
    /đáp án|kết quả|câu trả lời/u.test(s)?'answer':
    /^(xin chào|chào mừng|chào bạn)/u.test(s)?'greeting':
    /tóm lại|kết luận|như vậy/u.test(s)?'conclusion':
    /so với|nhiều hơn|ít hơn|so sánh/u.test(s)?'comparison':number?'data':'explain';
  const [action,visual]={
    question:['think_short','Câu hỏi'],answer:['nod_proud','Đáp án'],greeting:['wave_greet','Lời chào'],
    conclusion:['nod_proud','Ý chính'],comparison:['point_to','Bảng so sánh'],data:['point_to','Thẻ số'],
    explain:['glance_check','Từ khóa'],
  }[intent];
  const terms=sentence.replace(/[“”"]/gu,'').split(/\s+/).slice(0,5);
  while(terms.length>1&&[...terms.join(' ')].length>34)terms.pop();
  const short=terms.join(' ').replace(/[,.;:!?]+$/u,'');
  const question=s.startsWith('xác suất')&&s.includes('bao nhiêu')?'Xác suất bao nhiêu?':short+'?';
  const label=intent==='question'?question:intent==='comparison'?short:number||short;
  return {intent,action,visual,label};
}

// An anchor must be unique inside the VO line, just as in compile().
export function accent(words,energy,earliest,latest){
  const choices=[];
  for(let i=0;i<words.length;i++){
    const at=frame(words[i].start);
    if(at<earliest||at>latest||energy[i]<.001)continue;
    for(const n of [2,3,1]){
      if(i+n>words.length)continue;
      const seq=words.slice(i,i+n);
      if(words.filter((_,k)=>seq.every((w,j)=>w.word===words[k+j]?.word)).length!==1)continue;
      choices.push({frame:at,phrase:seq.map(w=>w.word).join(' '),rms:energy[i]});
      break;
    }
  }
  return choices.sort((a,b)=>b.rms-a.rms)[0];
}

function layout(label,zoom,feet,kind){
  for(const pos of ['center','right']){
    for(const size of [...label].length>8?['large','compact']:['compact','large']){
      const box=place(pos,kind,{},size);
      const host={x:feet.x-112,y:feet.y-455,w:224,h:455};
      const free=1-(box.w*box.h+host.w*host.h)*zoom**2/(1920*1080);
      if(free>=.4&&!overlaps(box,host,24))return {pos,size,free,next:safeAnchor(box,[box])};
    }
  }
  throw Error('Không đủ khoảng trống cho vật thể');
}

export function plan({id,title,raw,wav,transcript,labels,assets=[]}){
  const {words,beats}=splitSpeech(raw,transcript);
  const {duration:seconds,energy}=wav?measure(wav,words):
    {duration:words.at(-1).end+.4,energy:words.map(()=>0)};
  if(labels!==undefined&&(!Array.isArray(labels)||labels.length!==beats.length))throw Error('Cần một nhãn cho mỗi câu');
  if(!Array.isArray(assets))throw Error('Danh sách vật thể không hợp lệ');
  for(const asset of assets){
    if(!['image','chart','react_table'].includes(asset?.type)||typeof asset.match!=='string'||!asset.match.trim())
      throw Error('Cần loại vật thể và cụm từ khóa');
    fileFor(asset.source);
  }
  const rows=[],scenes=[],decisions=[];
  let active=false,feet={x:335,y:776};
  for(const [i,{sentence,words:line,offset}] of beats.entries()){
    const start=frame(line[0].start),stop=frame(beats[i+1]?.words[0].start??seconds);
    const suggestion=suggest(sentence),name='card'+(i+1);
    const label=labels?.[i]??suggestion.label;
    if(typeof label!=='string'||!label.trim()||/[\p{Cc}"`|{}*\[\]]/u.test(label)||[...label].length>36)
      throw Error('Nhãn không hợp lệ hoặc dài quá 36 ký tự ở câu '+(i+1));
    const phrase=s=>' '+s.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]+/gu,' ').trim()+' ';
    const asset=assets.find(a=>phrase(a.match).trim()&&phrase(sentence).includes(phrase(a.match)));
    const kind=asset?.type??'kinetic_text';
    const source=asset?.source??'"'+label+'"';
    const beat={sentence,start,stop,...suggestion,label,kind,source,camera:'wide'};
    decisions.push(beat);
    scenes.push('## SCENE '+String(i+1).padStart(2,'0'),'**VO:** "'+sentence+'"');
    const clear=active?duration('sweep_clear'):0;
    if(stop-start<clear+12){
      beat.warning='Câu ngắn, giữ nguyên hình trước';continue;
    }
    if(active)scenes.push('> @during [ACT:sweep_clear -> ALL]');
    const entry=!asset?'type_text':kind==='image'?'paste_in':'pull_slide';
    const length=asset?duration(entry):Math.max(12,[...label].length*4);
    const intro=length<=stop-start-clear?entry:null;
    const earliest=start+clear+(intro?length:14);
    const cue=(!intro&&beat.action==='point_to')?null:accent(line,energy.slice(offset,offset+line.length),earliest,stop-duration(beat.action));
    const zoom=['data','answer','question','comparison'].includes(beat.intent)&&stop-earliest>=2*glide?1.14:1;
    const {pos,size,free,next}=layout(label,zoom,feet,kind);
    if(intro)feet=next;
    Object.assign(beat,{pos,size,free,intro,gesture:cue??null});
    rows.push('| `'+name+'` | `'+kind+'` | `'+source+'` | `center` |');
    scenes.push('> '+(active?'':'@during ')+'[OBJ:'+name+' | pos='+pos+' | size='+size+']'+(intro?' [ACT:'+intro+' -> '+name+']':''));
    active=true;
    const zoomAtCue=cue&&cue.frame+2*glide<=stop;
    if(cue)scenes.push('> {@'+cue.phrase+'} [ACT:'+beat.action+(beat.action==='point_to'?' -> '+name:'')+']'+
      (zoom>1&&zoomAtCue?' [CAM:zoom_in -> '+name+' | zoom='+zoom+']':''));
    if(zoom>1&&(!cue||zoomAtCue)){
      if(!cue)scenes.push('> [CAM:zoom_in -> '+name+' | zoom='+zoom+']');
      scenes.push('> [CAM:reset]');beat.camera='zoom-reset';
    }
  }
  if(!active)throw Error('Không có câu đủ dài để hiện chữ');
  const md=['---','episode_id: '+JSON.stringify(id),'title: '+JSON.stringify(title),'fps: 60','resolution: "1920x1080"',
    'voiceover_file: "/episodes/'+id+'/vo.wav"','target_duration_sec: '+seconds,'status: DRAFT','timing: '+(wav?'recorded':'estimated'),'target_lufs: -14','---',
    '','## Asset Manifest','| ID | Type | Source | Regions |','|---|---|---|---|',...rows,'',...scenes,''].join('\n');
  return {md,decisions};
}
