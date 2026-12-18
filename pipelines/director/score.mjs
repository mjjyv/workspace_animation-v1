// EP01 long cut. All times are absolute seconds in the Vietnamese recording.
// Separate stems keep sync effects independent of dialogue ducking.
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {landings,story} from './timeline.mjs';

const sr=48000, frames=story.duration*sr, tau=2*Math.PI;
const hz=n=>440*2**((n-69)/12);
const out=process.argv[2];
const samples=new Float32Array(frames*2);
let seed=230253;
const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/2147483648-1);
function layer(at,length,gain,pan,signal) {
  const start=Math.round(at*sr), n=Math.round(length*sr);
  for (let k=0; k<n && k+start<frames; k++) {
    const v=signal(k/sr,k/n)*gain*Math.min(1,k/72,(n-k)/240);
    samples[2*(k+start)]+=v*(1-pan*.42);
    samples[2*(k+start)+1]+=v*(1+pan*.42);
  }
}
function save(name) {
  const pcm=Buffer.alloc(samples.length*2);
  samples.forEach((v,j)=>{
    if (!Number.isFinite(v)||Math.abs(v)>1) throw Error('Invalid '+name+' sample '+j);
    pcm.writeInt16LE(Math.round(32767*v),2*j);
  });
  writeFileSync(join(out,name+'.pcm'),pcm);
  samples.fill(0);
}

// The bass speaks first. The piano answers slightly behind it, with a high
// bell partial that damps faster than the body of the note.
function key(at,note,len,amp,pan=0,attack=.009) {
  const w=tau*hz(note);
  layer(at,len,amp,pan,(t,u)=>{
    const a=t*w;
    return Math.min(1,t/attack)*Math.exp(-4.3*u)*
      (.68*Math.sin(a)+.26*Math.sin(a*1.0017)+
       Math.exp(-6*u)*(.26*Math.sin(a*2.002)+.1*Math.sin(a*4.013)));
  });
}
function phrase(start,beat,chords,weight=1) {
  chords.forEach(([bass,third,fifth,top],i)=>{
    const t=start+4*i*beat;
    key(t,bass,beat*3.85,.07*weight,-.12,.027);
    key(t+.042,third,beat*3.7,.038*weight,-.73,.021);
    key(t+.081,fifth,beat*3.5,.034*weight,.65,.016);
    if (top) {
      key(t+beat*(i%2?1.5:1),top,beat*2.25,.042*weight,.28);
      if (i%3===0) key(t+beat*2.5,fifth,beat*1.45,.027*weight,-.32);
    }
  });
}
const D=[50,57,66,69],Bm=[47,54,62,66],G=[43,59,62,69],A=[45,57,61,64],
      Em=[40,55,62,66],D6=[50,59,66,69],Asus=[45,59,62,0];
// Open question, false certainty, silence before the correction.
phrase(.08,.762,[D6,G,Asus],.83);
phrase(9.52,.84,[Bm,Asus],.8);
key(16.24,64,.63,.039);
key(16.57,61,.71,.031);
phrase(20.88,.68,[D,G,Asus]);
// One person vs. all pairs. The same motif changes register at "bất kỳ".
phrase(29.08,.814,[Bm,Em,Asus],.86);
phrase(42.34,.85,[G,D6,Em,A,D]);
phrase(60.63,.775,[Bm,G,Em,Asus],.85);
phrase(73.12,.683,[D,G,Bm,A]);
key(84.18,57,.64,.045,-.2);
key(84.63,61,.85,.041,.2);
[38,57,62,66,76].forEach((n,i)=>key(86.86+i*.11,n,2.12-i*.11,.057-i*.005,(i-2)*.29,.024));
save('music');

function brush(at,len,amp,pan=0,cut=.18) {
  let lp=0;
  layer(at,len,amp,pan,(_,u)=>(lp+=cut*(random()-lp))*Math.sin(Math.PI*u)**1.45);
}
function hit(at,amp=.1,pan=0,pitch=240) {
  brush(at,.053,amp,pan,.45);
  layer(at,.145,amp,pan,(t,u)=>Math.sin(tau*pitch*t*(1-.16*u))*Math.exp(-6*u));
}
function flip(at,pan) {
  brush(at-.143,.204,.135,pan);
  hit(at+.021,.083,pan,184);
}
function sparkle(at,notes) {
  notes.forEach((n,i)=>key(at+.096*i,n,.67,.059-i*.007,(i-1)*.34,.003));
}
flip(.22,-.5);
flip(.41,.5);
[2.54,2.71,2.87].forEach((t,i)=>hit(t,.062,i*.42-.42,310+52*i));
key(5.77,69,.42,.054,-.45);
key(6.02,73,.42,.054,.45);
flip(6.92,-.5);
flip(7.08,.5);
sparkle(7.26,[74,78]);
[10.88,11.36,11.8,13.92].forEach((t,i)=>hit(t,.08,i*.3-.45,[350,255,350,482][i]));
// Two scratch strokes and a muted stop. Leave the answer free of clutter.
brush(18.39,.2,.166,-.21,.38);
brush(18.55,.24,.147,.21,.33);
hit(18.59,.136,0,113);
sparkle(21.02,[69,74,78]);
// Coin rings in loose non-harmonic partials, then settles in two bounces.
for (const [t,gain] of [[24.07,.062],[24.71,.049],[24.86,.026]]) {
  layer(t,.49,gain,.32,(s,u)=>Math.exp(-6*u)*(
    Math.sin(tau*1247*s)+.52*Math.sin(tau*1983*s)+.22*Math.sin(tau*3020*s)));
}
brush(28.88,.4,.089);
hit(31.69,.075);
for (let k=0;k<22;k++) {
  const p=k/21;
  key(landings[k],[62,66,69,71,74][k%5],.125,.016,Math.sin(tau*p),.002);
}
sparkle(36.75,[69,74]);
brush(40.69,.37,.117);
key(43.16,67,.57,.067,-.44);
key(43.63,71,.57,.067,.44);
[45.46,46.71,48.0,49.34,50.82].forEach((t,i)=>hit(t,.055,(i%2-.5)*.74,236+i*44));
brush(52.96,1.83,.072,0,.06);
[62,64,66,69,71,74,78].forEach((n,i)=>key(53.03+i*.247,n,.41,.037,i*.21-.65));
sparkle(54.77,[74,81]);
[56.58,57.88,59.15].forEach((t,i)=>key(t,[74,71,69][i],.54,.042,i*.56-.56));
flip(60.63,-.35);
[61.42,62.83,64.61,65.4,68.3,69.57,69.97,70.35,70.8]
  .forEach((t,i)=>key(t,[71,69,67,66,64,62,61,59,57][i],.32,.046,.43-i*.096,.003));
flip(73.12,.3);
sparkle(76.35,[69,74]);
brush(78.22,1.25,.077,0,.047);
sparkle(80.23,[66,71,74]);
brush(84.18,.49,.08,-.3,.22);
key(87.176,78,1.62,.046,.42);
key(87.434,81,1.48,.039,-.42);
save('foley');
