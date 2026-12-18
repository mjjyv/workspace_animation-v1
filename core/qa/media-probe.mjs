#!/usr/bin/env node
/**
 * Zero-subprocess media inspector powered by Mediabunny (TypeScript/ESM).
 * Usage: node scripts/media-probe.mjs <file1> [file2 ...] [--fps=24]
 */
import fs from "node:fs";
import path from "node:path";
import { Input, ALL_FORMATS, BufferSource } from "mediabunny";

const args = process.argv.slice(2);
let fps = 24;
const files = [];

for (const arg of args) {
  if (arg.startsWith("--fps=")) {
    fps = Number(arg.slice(6)) || 24;
  } else {
    files.push(arg);
  }
}

if (files.length === 0) {
  console.error("Usage: node scripts/media-probe.mjs <media-file...> [--fps=24]");
  process.exit(1);
}

for (const file of files) {
  const abs = path.resolve(file);
  const buf = fs.readFileSync(abs);
  const input = new Input({
    formats: ALL_FORMATS,
    source: new BufferSource(buf),
  });

  const duration = await input.computeDuration();
  const tracks = await input.getTracks();
  const trackSummary = tracks.map((t) => ({
    type: t.type,
    codec: t.codec,
    ...(t.isVideoTrack()
      ? { width: t.displayWidth, height: t.displayHeight }
      : {}),
    ...(t.isAudioTrack()
      ? { sampleRate: t.sampleRate, channels: t.numberOfChannels }
      : {}),
  }));

  console.log(
    JSON.stringify(
      {
        file,
        sizeBytes: buf.length,
        durationSec: Number(duration.toFixed(3)),
        framesAtFps: Math.ceil(duration * fps),
        fps,
        tracks: trackSummary,
      },
      null,
      2
    )
  );
  input.dispose();
}
