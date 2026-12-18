#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
d=out/episodes/01-ep01-short
ffmpeg -nostdin -v error -y -i "$d/avant.mp4" -i "$d/episode_final.mp4" -filter_complex "[0:v]scale=960:540[a];[1:v]scale=960:540[b];[a][b]hstack=inputs=2:shortest=1,pad=1920:620:0:80:0x213242,drawbox=x=958:y=80:w=4:h=540:c=0xd6e0e2:t=fill,drawtext=fontfile=public/fonts/Lato-Bold.ttf:text='01   /   Bản trước':fontcolor=0xd7e3e4:fontsize=32:x=42:y=24,drawtext=fontfile=public/fonts/Lato-Bold.ttf:text='02   /   Bản chỉnh diễn xuất':fontcolor=0x91e3d2:fontsize=32:x=1002:y=24[v]" -map '[v]' -map 1:a:0 -c:v libx264 -preset veryfast -crf 16 -threads 4 -pix_fmt yuv420p -c:a copy -movflags +faststart "$d/compare.mp4"
ffprobe -v error -select_streams v:0 -show_entries stream=nb_frames,width,height,duration,avg_frame_rate "$d/compare.mp4"
