import {wordsOf} from '../pipelines/remotion/compiler.mjs';

// The two production voice tracks use little-endian 16-bit PCM. Skip metadata
// chunks (including RIFF padding) instead of assuming a 44-byte WAV header.
export function measure(wav,words){
  const tag=i=>wav.toString('ascii',i,i+4);
  if(tag(0)!=='RIFF'||tag(8)!=='WAVE')throw Error('Cần tệp WAV');
  let fmt,data;
  for(let i=12;i+8<=wav.length;){
    const n=wav.readUInt32LE(i+4),end=i+8+n;
    if(end>wav.length)throw Error('WAV bị cắt');
    if(tag(i)==='fmt ')fmt=wav.subarray(i+8,end);
    if(tag(i)==='data')data=wav.subarray(i+8,end);
    i=end+n%2;
  }
  const channels=fmt?.length>=16?fmt.readUInt16LE(2):0;
  if(![1,2].includes(channels)||fmt.readUInt16LE(0)!==1||fmt.readUInt32LE(4)!==48000||
      fmt.readUInt16LE(14)!==16||!data?.length||data.length%(channels*2))
    throw Error('Cần WAV PCM 16 bit, 48 kHz, mono hoặc stereo');
  const duration=data.length/(96000*channels);
  const energy=words.map(({start,end},i)=>{
    if(end>duration+1e-6||start>=duration)throw Error('Mốc từ vượt WAV #'+(i+1));
    const a=Math.floor(start*48000)*channels,b=Math.min(data.length/2,Math.ceil(end*48000)*channels);
    let sum=0;
    for(let j=a;j<b;j++)sum+=data.readInt16LE(2*j)**2;
    return Math.sqrt(sum/(b-a))/32768;
  });
  return {duration,energy};
}

export function splitSpeech(raw,transcript){
  const words=wordsOf(raw);
  const src=Array.isArray(raw)?raw:raw.word_segments??raw.segments.flatMap(s=>s.words);
  let lines=[];
  if(transcript!==undefined){
    lines=transcript.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
  }else{
    let group=[];
    for(const [i,w] of words.entries()){
      const token=(src[i].word??src[i].text??src[i].w).trim();
      group.push(token);
      if(/[.!?…]$/u.test(token)||!words[i+1]||words[i+1].start-w.end>=.45||group.length>=18){
        lines.push(group.join(' '));group=[];
      }
    }
  }
  let offset=0;
  const beats=lines.map((s,i)=>{
    const sentence=s.normalize('NFC').replace(/\s+/gu,' ');
    if(/[\[\]`|{}*]/u.test(sentence))throw Error('Ký tự lệnh trong lời đọc dòng '+(i+1));
    const tokens=sentence.toLowerCase().split(' ').map(t=>t.replace(/[^\p{L}\p{N}]/gu,'')).filter(Boolean);
    if(!tokens.length||tokens.some((t,j)=>words[offset+j]?.word!==t))
      throw Error('Lời không khớp mốc từ dòng '+(i+1));
    const start=offset;
    offset+=tokens.length;
    return {sentence,offset:start,words:words.slice(start,offset)};
  });
  if(offset!==words.length)throw Error('Lời đọc thiếu từ');
  return {words,beats};
}

// Editing guide only. Never synthesize a voice file or claim measured accents.
export function estimate(transcript){
  const raw=[];
  let ms=150;
  for(const line of transcript.split(/\r?\n/)){
    const tokens=line.trim().split(/\s+/u).filter(w=>/[\p{L}\p{N}]/u.test(w));
    if(!tokens.length)continue;
    for(const text of tokens){
      raw.push({text,start_s:ms/1000,dur_s:.28});
      ms+=/[,:;]$/u.test(text)?420:280;
    }
    ms+=400;
  }
  return raw;
}
