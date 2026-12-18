import {samplePose,salute,wonder} from '../../core/fallow/actions.ts';
import type {Timeline,Event} from './types.ts';
import {clamp,envelope,mix} from '../../core/fallow/motion.ts';
export {rad,end,limb} from '../../core/fallow/skeleton.ts';
// Overlapping envelopes let a gesture settle while the next thought begins.
// Each channel is evaluated at absolute time, including when rendering in reverse.
export function acting(t:Timeline,f:number,acts:Event[]){
  let weight=0,bend=0,lean=0,tilt=0,upper=79,lower=8,stick=52,free=118,wrist=88;
  let think=0,proud=0,nod=0,attention=0,onHip=0,startle=0,alert=0,celebrate=0;
  let smile=0,gazeBias=0;
  let focus:Event|undefined;
  const wave=(a:number,b:number,c:number,d:number)=>envelope(f,a,b,c,d);
  const pilot=t.meta.staging==='birthday';
  for(const e of acts){
    const {start:s,end:z}=e;
    if(f<s-48||f>z+110)continue;
    const prep=wave(s-22,s-8,s-7,s+9);
    const hit=wave(s-6,s+14,z-6,z+24);
    const press=wave(s-12,s+2,s+3,s+22);
    if(e.name==='paste_in'||e.name==='pull_heavy'){
      const heavy=e.name==='pull_heavy';
      const catchIt=wave(s-9,s+13,s+17,z+5);
      const tug=wave(s+10,z-15,z-10,z+25);
      bend+=9*press+(heavy?16:5)*tug;
      weight+=12*catchIt-18*tug;
      lean+=22*catchIt-(heavy?40:13)*tug;
      tilt+=6*prep-9*catchIt+5*tug;
      upper-=39*catchIt; lower-=51*catchIt+18*tug;stick-=67*catchIt+14*tug;
      free+=22*tug;wrist-=41*tug;
    }
    if(e.name==='pull_slide'){
      const catchIt=wave(s-9,s+10,s+14,z+4);
      const glide=wave(s+8,z-10,z-6,z+22);
      bend+=4*press+5*glide;
      weight+=8*catchIt-10*glide;
      lean+=15*catchIt-18*glide;
      tilt+=4*prep-6*catchIt+4*glide;
      upper-=34*catchIt;lower-=42*catchIt+12*glide;stick-=52*catchIt+10*glide;
      free+=16*glide;wrist-=28*glide;
    }
    if(e.name==='pop_gif'){
      const pop=wave(s-8,s+9,z-4,z+20);
      bend-=4*pop;weight+=6*pop;lean+=12*pop;tilt+=-6*prep-5*pop;
      upper-=42*pop;lower-=48*pop;stick-=62*pop;
      free+=26*pop;wrist-=38*pop;
    }
    if(e.name==='think_short'){
      // Hold the question through the silence. Second time, turn to the audience.
      const q=wave(s+2,z+6,z+(pilot?43:16),z+(pilot?78:39));
      think+=q;weight-=12*q;lean+=8*q;tilt-=14*q;onHip+=q;
      upper-=6*q;lower-=49*q;stick-=113*q;
      free+=21*q;wrist-=47*q;
      if(pilot&&s>t.lines[1].start)attention+=wave(s+7,z+5,z+70,z+94);
    }
    if(e.name==='sweep_clear'){
      const sw=wave(s-8,s+11,s+12,z+7);
      lean+=-11*prep+17*sw;weight+=9*sw;bend+=7*sw;
      upper-=22*sw;lower-=44*sw;stick-=42*sw;tilt+=8*sw;
      free+=22*sw;wrist+=16*sw;
    }
    if(e.name==='type_text'){
      upper-=28*hit;lower-=41*hit;stick-=54*hit;
      lean-=21*prep;tilt-=8*prep;startle+=wave(s-5,s+6,s+10,z+11);
      free+=28*hit;wrist+=51*hit;
    }
    if(e.name==='point_to'||e.name.endsWith('_highlight')){
      const mark=e.name!=='point_to';
      const w=mark?wave(s-20,s,z-1,z+25):wave(s-9,s+13,z-3,z+22);
      if(w>0){
        focus=e;onHip+=w;
        lean+=20*w;weight+=10*w;tilt+=5*w;
        upper+=(30-upper)*w;lower+=(-35-lower)*w;
        free+=(138-free)*w;wrist+=(42-wrist)*w;
      }
      bend+=5*prep;lean-=8*prep;
    }
    if(e.name==='press_play'||e.name==='pause_frame'){
      const pause=e.name==='pause_frame';
      const w=wave(s-8,s+8,z-4,z+18);
      const tap=wave(s+1,s+9,s+10,z+7);
      if(w>0){
        if(e.box)focus=e;
        onHip+=w;
        lean+=(pause?12:16)*w+(pause?-8:6)*tap;
        weight+=(pause?6:8)*w;
        tilt+=pause?-5*tap:4*w;
        upper+=((pause?26:34)-upper)*w;lower+=((pause?-38:-28)-lower)*w;
        free+=(136-free)*w;wrist+=(44-wrist)*w;
      }
      bend+=4*prep+3*tap;
      if(pause)startle+=.35*tap;
    }
    if(e.name==='nod_proud'){
      proud+=wave(s+5,z-3,z+66,z+87);
      nod+=wave(s+10,s+20,s+21,s+37)-.38*wave(s+1,s+8,s+9,s+18);
      attention+=wave(s+1,s+21,z+65,z+86);
      weight-=9*proud;lean-=13*proud;tilt+=14*nod-6*proud;
      upper-=12*proud;lower-=25*proud;stick-=12*proud;
      free+=24*proud;wrist-=45*proud;onHip+=proud;
    }
    if(e.name==='shrug_playful'){
      const shrug=wave(s-6,s+10,z-4,z+28);
      attention+=.75*wave(s-4,s+12,z-2,z+26);
      proud+=.4*shrug;
      bend+=5*shrug;weight-=6*shrug;lean-=8*shrug;tilt+=10*shrug;
      upper-=36*shrug;lower-=54*shrug;stick-=45*shrug;
      free+=38*shrug;wrist-=64*shrug;
    }
    if(e.name==='alert_react'){
      const w=wave(s-4,s+6,z-3,z+18);
      const hop=wave(s-2,s+5,s+6,s+16);
      attention+=w;alert+=w;startle+=.55*hop;
      bend-=8*hop;tilt-=7*w;weight+=4*hop;
      upper-=22*w;lower-=28*w;stick-=34*w;
      free-=18*w;wrist-=32*w;
    }
    if(e.name==='glance_check'){
      const g=wave(s-4,s+8,z-4,z+22);
      attention+=.6*wave(s-2,s+8,s+10,z+18);
      tilt+=11*g;lean-=7*g;weight-=5*g;
      upper-=10*g;lower-=14*g;onHip+=.65*g;
    }
    // The free hand performs the greeting so the front grip can keep the baton.
    if(e.name==='salute'){
      const g=salute(f/t.fps,s/t.fps,(s+30)/t.fps,(z-26)/t.fps,z/t.fps);
      lean+=g.lean;tilt+=g.tilt;gazeBias+=g.look;smile+=g.smile;
      free=mix(free,190+g.dx*.5,g.weight);
      wrist=mix(wrist,245+g.dy*1.7,g.weight);
    }
    if(e.name==='wonder'){
      const g=wonder(f/t.fps,s/t.fps,(s+22)/t.fps,(z-29)/t.fps,z/t.fps);
      lean+=g.lean;tilt+=g.tilt;startle+=g.surprise;gazeBias-=.55*g.weight;
    }
    if(e.name==='bow'&&f>=s&&f<=z){
      const u=clamp((f-s)/(z-s),0,1);
      const q=samplePose(u,[[0,'rest'],[.4,'bow'],[.6,'bow'],[1,'rest']]);
      const w=envelope(u,0,.4,.6,1);
      lean+=q.lean;tilt+=q.tilt;bend+=42*q.crouch;attention+=q.audience;
      smile+=q.smile;gazeBias+=q.look;startle+=q.surprise;
      upper=mix(upper,q.upper,w);lower=mix(lower,q.lower,w);stick=mix(stick,q.stick,w);
      free=mix(free,q.far,w);wrist=mix(wrist,q.fore,w);
    }
    if(e.name==='wave_greet'){
      const w=wave(s-6,s+10,z-5,z+24);
      const wag=Math.sin((f-s)*.42)*w;
      attention+=.92*w;proud+=.85*w;
      lean-=6*w;tilt+=6*w+5*wag;
      free+=(-175-free)*w+18*wag;wrist+=(-128-wrist)*w+34*wag;
      upper+=(72-upper)*w;lower+=(18-lower)*w;stick+=(48-stick)*w;
    }
    if(e.name==='celebrate_small'){
      const w=wave(s-6,s+9,z-5,z+24);
      const hop=wave(s,s+8,s+9,s+20);
      attention+=.88*w;proud+=.95*w;celebrate+=w;
      bend-=11*hop;tilt-=6*w;
      upper+=(35-upper)*w;lower+=(-55-lower)*w;stick+=(-70-stick)*w;
      free+=(-125-free)*w;wrist+=(-75-wrist)*w;
    }
  }
  if(pilot){
    const point=acts.find(e=>e.name==='point_to')!.start;
    const draw=acts.find(e=>e.name==='circle_highlight')!.start;
    // Count the crowd, pause, then do a double take at the matching dates.
    const scan=wave(point-91,point-57,point-48,point-15);
    lean+=15*scan;tilt+=9*scan;weight+=7*scan;
    upper-=13*scan;lower-=21*scan;stick-=32*scan;
    const discovery=wave(draw-44,draw-27,draw-23,draw-4);
    startle+=discovery;
    const glance=wave(draw-54,draw-42,draw-34,draw-18);
    tilt-=10*glance;lean+=10*glance;
    const invite=wave(draw+93,draw+117,draw+137,draw+163);
    free+=(122-free)*invite;wrist+=(196-wrist)*invite;onHip*=1-invite;
  }
  return {weight,bend,lean,tilt,upper,lower,stick,free,wrist,think,proud,nod,
    attention:clamp(attention,0,1),onHip:clamp(onHip,0,1),startle,alert,celebrate,focus,smile,gazeBias};
}
