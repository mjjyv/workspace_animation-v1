#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
episode=${1:-01-ep01-short}
[[ $episode =~ ^[a-zA-Z0-9_-]+$ ]] || exit 2
dir=out/episodes/$episode
ffmpeg -nostdin -loglevel error -i "$dir/episode_final.mp4" -an -vf scale=960:540 -pix_fmt rgb24 -f rawvideo - | node core/qa/check-baton.mjs "$dir"
