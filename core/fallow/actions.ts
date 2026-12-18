import {mix,smoothstep,envelope} from './motion.ts';
import {expressions} from './expression.ts';

// Angles in degrees, gaze and expression channels normalized. Keys are absolute seconds.
export const poses={
  rest:{upper:98,lower:43,stick:34,lean:0,tilt:0,look:0,surprise:0,audience:0,smile:0,far:125,fore:73,crouch:0},
  scan:{upper:77,lower:-19,stick:-12,lean:6,tilt:-5,look:-.44,surprise:0,audience:0,smile:0,far:130,fore:66,crouch:0},
  high:{upper:47,lower:-40,stick:-31,lean:8,tilt:-12,look:-.8,surprise:.3,audience:0,smile:0,far:131,fore:80,crouch:0},
  low:{upper:69,lower:5,stick:15,lean:11,tilt:9,look:.67,surprise:0,audience:0,smile:0,far:140,fore:82,crouch:.1},
  think:{upper:104,lower:2,stick:26,lean:0,tilt:10,look:.14,surprise:0,audience:.82,smile:0,far:135,fore:48,crouch:0},
  shrug:{upper:98,lower:22,stick:36,lean:-3,tilt:-7,look:-.3,surprise:.24,audience:1,smile:0,far:166,fore:226,crouch:0},
  yes:{upper:72,lower:-26,stick:-4,lean:4,tilt:4,look:0,surprise:0,audience:.87,smile:1,far:128,fore:70,crouch:0},
  startle:{upper:107,lower:3,stick:-29,lean:-10,tilt:-14,look:-.85,surprise:1,audience:.12,smile:0,far:161,fore:140,crouch:.24},
  point:{upper:37,lower:-24,stick:-1,lean:8,tilt:-3,look:-.12,surprise:.18,audience:0,smile:0,far:145,fore:97,crouch:0},
  lowPoint:{upper:44,lower:-2,stick:20,lean:10,tilt:6,look:.5,surprise:0,audience:0,smile:0,far:138,fore:87,crouch:0},
  taDa:{upper:64,lower:-36,stick:-22,lean:0,tilt:-7,look:-.2,surprise:.3,audience:.83,smile:1,far:162,fore:213,crouch:0},
  bow:{upper:85,lower:16,stick:19,lean:9,tilt:15,look:.68,surprise:.12,audience:.8,smile:.8,far:125,fore:74,crouch:.15},
  watch:{upper:96,lower:29,stick:28,lean:0,tilt:-10,look:-.7,surprise:.2,audience:0,smile:0,far:123,fore:67,crouch:0},
} as const;
export type PoseName=keyof typeof poses;
export type PoseKey=readonly [number,PoseName];
export type Channels=Record<keyof typeof poses.rest,number>;

export function samplePose(t:number,keys:readonly PoseKey[]):Channels{
  if(!keys.length||!Number.isFinite(t))throw RangeError('Missing pose or invalid time');
  for(let i=0;i<keys.length;i++){
    const [at,name]=keys[i];
    if(!Number.isFinite(at)||!Object.hasOwn(poses,name)||(i>0&&at<=keys[i-1][0]))
      throw RangeError('Invalid pose key '+i);
  }
  const j=Math.max(0,keys.findLastIndex(([at])=>at<=t));
  const [a,from]=keys[j],[b,to]=keys[j+1]??keys[j];
  const result={} as Channels;
  for(const k of Object.keys(poses.rest) as (keyof Channels)[]){
    const start=a-(k==='look' ? .065 : 0);
    result[k]=mix(poses[from][k],poses[to][k],smoothstep(start,start+Math.max(.001,b-a),t));
  }
  return result;
}

// Sample a gesture with a smooth entry, hold and release. The reference clock is in seconds.
export function salute(t:number,start:number,peak:number,release:number,end:number){
  const weight=envelope(t,start,peak,release,end);
  const arc=(t-peak)*(Math.PI*2)*1.46;
  return {weight,lean:2*weight,tilt:-8*weight,look:expressions.greeting.look*weight,
    smile:expressions.greeting.smile*weight,dx:18*Math.sin(arc),dy:-10*Math.cos(arc)};
}
export function wonder(t:number,start:number,peak:number,release:number,end:number){
  const weight=envelope(t,start,peak,release,end);
  return {weight,lean:-7*weight,tilt:-18*weight,surprise:weight*expressions.curious.surprise};
}
