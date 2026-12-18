import {readFileSync} from 'node:fs';
import {loadEpisode,fileFor,json,wordsOf} from '../pipelines/remotion/compiler.mjs';
import {measure} from './speech.mjs';
import {suggest,accent} from './automation.mjs';
import {inspect,auditPacing,auditBaton} from './script-audit.mjs';

const [id,...flags]=process.argv.slice(2);
try{
  if(!id||flags.some(f=>!['--json','--strict'].includes(f)))throw Error('script:check <id> [--json] [--strict]');
  const t=loadEpisode(id);
  if(t.meta.timing==='estimated')throw Error('Tập còn dùng mốc nháp. Tạo lại với --voice và --words');
  const words=wordsOf(json('episodes/'+id+'/word_timestamps.json'));
  const {duration,energy}=measure(readFileSync(fileFor(t.meta.voiceover_file)),words);
  if(duration>t.totalFrames/t.fps+.01)throw Error('WAV dài hơn tập');
  let offset=0;
  const beats=t.lines.map(({sentence,start,end})=>{
    const n=sentence.split(/\s+/u).filter(w=>/[\p{L}\p{N}]/u.test(w)).length;
    const cue=accent(words.slice(offset,offset+n),energy.slice(offset,offset+n),start,end);
    offset+=n;
    return {sentence,start,end,...suggest(sentence),accent:cue??null};
  });
  const audit=inspect(t);
  const pacing=auditPacing(t);
  const batonWarnings=auditBaton(t);
  const allWarnings=[...audit.warnings,...batonWarnings,...pacing.warnings];
  const summary={
    errors:allWarnings.filter(w=>w.severity==='ERROR').length,
    warns:allWarnings.filter(w=>w.severity==='WARN').length,
    infos:allWarnings.filter(w=>w.severity==='INFO').length,
  };
  const report={id,duration,beats,...audit,warnings:allWarnings,pacing,summary};
  if(flags.includes('--json'))console.log(JSON.stringify(report,null,2));
  else{
    console.log(id,beats.length+' câu',t.totalFrames+' khung hình');
    for(const b of beats)console.log(b.start,b.visual,JSON.stringify(b.label),b.action,b.accent?.phrase??'—');
    if(report.skipped)console.log(report.skipped);
    console.log(`pacing: level=${pacing.pacingLevel} · avg=${pacing.avgBeatSec}s/beat · max_static=${pacing.maxStaticSec}s (limit ${pacing.maxStaticLimitSec}s) · hook=${pacing.hookWithinWindow?'OK':'MISS'} (${pacing.firstVisualSec??'—'}s)`);
    for(const w of allWarnings)console.log(`[${w.severity}]`,w.code,w.id,w.start+'–'+w.end,w.reason+(w.durationSec?` (${w.durationSec}s)`:''));
    console.log(`${summary.errors} lỗi (ERROR) · ${summary.warns} cảnh báo (WARN) · ${summary.infos} ghi chú zoom/chuyển cảnh (INFO)`);
  }
  if(flags.includes('--strict')&&(summary.errors||report.skipped))process.exitCode=1;
}catch(error){
  console.error(flags.includes('--json')?JSON.stringify({error:error.message}):error.message);
  process.exitCode=1;
}
