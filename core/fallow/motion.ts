/**
 * Shared deterministic motion math & timecode utilities for all Fallow pipelines.
 * Pure functions of absolute time — zero randomness or wall-clock dependencies.
 */

export const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

export const clamp = (v: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, v));

export const progressBetween = (
  frame: number,
  start: number,
  end: number
): number => {
  if (end <= start) return frame >= start ? 1 : 0;
  return clamp01((frame - start) / (end - start));
};

export const smoothstep = (edge0: number, edge1: number, x: number): number => {
  const t = edge0 === edge1 ? Number(x >= edge0) : clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

/** Smooth editorial ease-out cubic (zero bounce, zero overshoot). */
export const easeOutCubic = (t: number): number => {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
};

export const easeInOutCubic = (t: number): number => {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};

export const easeOutQuart = (t: number): number => {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 4);
};

/** Controlled overshoot (~6%) for lively illustrated entrances (Risograph / Shorts). */
export const easeOutBackSubtle = (t: number): number => {
  const c = clamp01(t);
  const c1 = 0.95;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
};

export const formatTimecode = (frame: number, fps: number): string => {
  const totalSeconds = Math.floor(frame / fps);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  const remFrames = frame % fps;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}:${String(remFrames).padStart(2, "0")}`;
};

export const mix=(a:number,b:number,u:number)=>a+(b-a)*u;
export function envelope(t:number,start:number,peak:number,release:number,end:number){
  return smoothstep(start,peak,t)*(1-smoothstep(release,end,t));
}
