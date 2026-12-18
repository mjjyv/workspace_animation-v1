import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {plan,suggest,accent} from '../scripts/automation.mjs';
import {measure,splitSpeech} from '../scripts/speech.mjs';
import {inspect,risks} from '../scripts/script-audit.mjs';
import {compile,json,loadEpisode} from '../pipelines/remotion/compiler.mjs';

const id='01-ep01-short';
const wav=readFileSync('public/episodes/'+id+'/vo.wav');
const raw=json('episodes/'+id+'/word_timestamps.json');
const transcript=loadEpisode(id).lines.map(l=>l.sentence).join('\n');
const input={id,title:'Tập "thử"',wav,raw,transcript};

test('Vietnamese intent, numeric units and questions preserve diacritics',()=>{
  assert.equal(suggest('Có hai mươi ba người.').label,'23 người');
  assert.equal(suggest('Đáp án là năm mươi phẩy bảy phần trăm.').label,'50,7%');
  assert.equal(suggest('Sau mười lăm giây').label,'15 giây');
  assert.equal(suggest('Đáp án là -12,5%').label,'-12,5%');
  assert.equal(suggest('Đáp án là âm hai phần trăm').label,'−2%');
  assert.equal(suggest('Có 3 người?').intent,'question');
  assert.equal(suggest('So với 20%').intent,'comparison');
  assert.equal(suggest('Xin chào!'.normalize('NFD')).action,'wave_greet');
  assert.equal(suggest('Tóm lại, nên làm ngay.').intent,'conclusion');
});

test('Speech grouping accepts segment input and refuses drift or injected tags',()=>{
  const words=[{word:'Đi!',start:0,end:.2},{word:'Nào',start:.2,end:.3},{word:'nhé',start:1,end:1.2}];
  assert.equal(splitSpeech({segments:[{words}]}).beats.length,3);
  assert.throws(()=>splitSpeech(raw,transcript+' thiếu'),/khớp/);
  assert.throws(()=>splitSpeech(raw,transcript.split('\n')[0]),/thiếu/);
  assert.throws(()=>splitSpeech(raw,transcript+' [ACT:x]'),/Ký tự/);
  assert.throws(()=>splitSpeech(words.reverse()),/Mốc từ/);
  assert.throws(()=>plan({...input,labels:['a','b','x|y']}),/Nhãn/);
});

test('RMS follows actual PCM levels, rejects silence as an accent and skips ambiguous anchors',()=>{
  const data=Buffer.alloc(44+96000);
  data.write('RIFF');data.writeUInt32LE(data.length-8,4);data.write('WAVEfmt ',8);data.writeUInt32LE(16,16);
  data.writeUInt16LE(1,20);data.writeUInt16LE(1,22);data.writeUInt32LE(48000,24);data.writeUInt16LE(16,34);
  data.write('data',36);data.writeUInt32LE(96000,40);
  for(let i=24000;i<48000;i++)data.writeInt16LE(16384,44+2*i);
  const words=[{word:'a',start:0,end:.5},{word:'b',start:.5,end:1}];
  const {energy}=measure(data,words);
  assert.deepEqual(energy,[0,.5]);
  assert.equal(accent(words,energy,0,59).frame,30);
  assert.equal(accent(words,energy,0,29),undefined);
  assert.equal(accent(Array(4).fill(words[0]),[1,0,0,0],0,0),undefined);
  assert.throws(()=>measure(data,[{start:.8,end:1.1}]),/vượt/);
  data.writeUInt32LE(44100,24);
  assert.throws(()=>measure(data,words),/48 kHz/);
  assert.throws(()=>measure(wav.subarray(0,100),words),/cắt/);
});

test('Voice to executable script is repeatable, with bounded movements and no host collisions',()=>{
  const draft=plan(input);
  assert.deepEqual(draft,plan(input));
  const t=compile(draft.md,raw,{},id);
  assert.deepEqual(draft.decisions.map(b=>b.intent),['data','question','answer']);
  assert.equal(t.events.filter(e=>e.name==='reset').length,3);
  assert.deepEqual(inspect(t),{checkedFrames:753,warnings:[]});
  for(const b of draft.decisions){
    assert.ok(b.free>=.4);
    assert.ok(t.events.some(e=>e.name===b.action&&e.start===b.gesture.frame&&e.end<=b.stop));
  }
  assert.equal(inspect(loadEpisode(id)).checkedFrames,0);
});

test('Approved assets are selected by whole phrases, with text as fallback',()=>{
  const assets=[{match:'người lạ',type:'image',source:'/episodes/01-ep01-short/people.svg'},
    {match:'ngày sinh',type:'react_table',source:'/episodes/01-ep01-short/example-table.json'}];
  const draft=plan({...input,assets});
  const t=compile(draft.md,raw,{},id);
  assert.deepEqual(Object.values(t.objects).map(o=>o.type),['image','react_table','kinetic_text']);
  assert.deepEqual(inspect(t).warnings,[]);
  assert.throws(()=>plan({...input,assets:[{...assets[0],source:'/episodes/../a'}]}),/an toàn/);
});

test('Tight lines leave time for the next beat and never schedule a partial zoom',()=>{
  const tiny=[{word:'ơi',start:.01,end:.1},{word:'chào',start:.15,end:.3},{word:'tạm',start:.48,end:.6}];
  const draft=plan({...input,raw:tiny,transcript:'Ơi\nChào\nTạm'});
  assert.ok(draft.decisions[0].warning);
  assert.equal(draft.decisions[1].camera,'wide');
  assert.doesNotThrow(()=>compile(draft.md,tiny,{},id));
});

test('Projection distinguishes off-page content, crop and body intersections',()=>{
  const v={cam:{x:960,y:540},zoom:1,dir:1,scale:1,feet:{x:300,y:700},
    head:{x:0,y:-300},shoulder:{x:0,y:-200},hip:{x:0,y:-100}};
  const box={x:250,y:350,w:120,h:100};
  assert.deepEqual(risks(box,v),['host']);
  assert.deepEqual(risks({...box,x:1800},v),['crop']);
  assert.deepEqual(risks({...box,x:2200},v),[]);
});

test('Text drafts are visibly estimated, with no invented acoustic accents',async()=>{
  const {estimate}=await import('../scripts/speech.mjs');
  const draft=plan({...input,wav:undefined,raw:estimate(transcript)});
  assert.match(draft.md,/timing: estimated/);
  assert.ok(draft.decisions.every(b=>!b.gesture));
  assert.doesNotThrow(()=>compile(draft.md,estimate(transcript),{},id));
});

test('A card at the page edge can have fully visible text, and distant table cells leave a gap',async()=>{
  const {textAreas}=await import('../scripts/script-audit.mjs');
  const b={x:1500,y:340,w:400,h:350};
  const [text]=textAreas({type:'kinetic_text',source:'11,2 km/s'},b);
  assert.ok(text.x+text.w<=1896);
  const cells=textAreas({type:'react_table',rows:[['A','B'],['1','2']]},b);
  assert.equal(cells.length,4);
  assert.ok(cells[0].x+cells[0].w<cells[1].x);
});
