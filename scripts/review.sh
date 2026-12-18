#!/usr/bin/env bash
# Review frames for the birthday pilot only. Keep the before/after baseline intact.
set -euo pipefail
cd "$(dirname "$0")/.."
d=out/episodes/01-ep01-short
bash core/qa/check-baton.sh 01-ep01-short
ffmpeg -nostdin -loglevel error -y -i "$d/episode_final.mp4" -vf "select='eq(n,166)'" -frames:v 1 "$d/board.png"
ffmpeg -nostdin -loglevel error -y -i "$d/episode_final.mp4" -vf "select='eq(n,23)+eq(n,100)+eq(n,169)+eq(n,225)+eq(n,322)+eq(n,385)+eq(n,438)+eq(n,537)+eq(n,614)+eq(n,653)+eq(n,689)+eq(n,754)',crop=720:720:0:175,scale=360:360,tile=4x3:padding=4:margin=4:color=0xdde4e4" -frames:v 1 "$d/acting.png"
if [[ -f "$d/avant.mp4" ]]; then
  bash scripts/compare.sh
  ffmpeg -nostdin -loglevel error -y -ss 8.90 -i "$d/compare.mp4" -frames:v 1 "$d/compare.png"
fi
