#!/usr/bin/env bash
# Negative control for the pilot. Mask one frame only in the decoded stream.
set -euo pipefail
cd "$(dirname "$0")/../.."
tmp=$(mktemp -d)
trap 'rm -f "$tmp/props.json" "$tmp/baton.qa.json"; rmdir "$tmp"' EXIT
cp out/episodes/01-ep01-short/props.json "$tmp/props.json"
if ffmpeg -nostdin -loglevel error -i out/episodes/01-ep01-short/episode_final.mp4 -an -vf "scale=960:540,drawbox=x=0:y=0:w=400:h=540:color=white:t=fill:enable='eq(n,438)'" -pix_fmt rgb24 -f rawvideo - | node core/qa/check-baton.mjs "$tmp"; then
  echo 'Bộ dò bỏ sót frame bị che' >&2
  exit 1
fi
node --input-type=module - "$tmp/baton.qa.json" <<'JS'
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const q=JSON.parse(readFileSync(process.argv[2],'utf8'));
assert.equal(q.decodedFrames,780);
assert.deepEqual(q.missing.map(x=>x.frame),[438]);
writeFileSync('out/episodes/01-ep01-short/baton.control.json',JSON.stringify({test:'mask one decoded frame',expected:[438],observed:q.missing,status:'PASS'},null,2)+'\n');
console.log('PASS · Phát hiện đúng một khung hình bị che ở frame 438.');
JS
