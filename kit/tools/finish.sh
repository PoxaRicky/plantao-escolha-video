#!/bin/bash
# bash finish.sh "Title" : linear gain to ~-14 LUFS + -1 dBFS limiter, H.264 CRF 17 + AAC, QA
set -e
TITLE="$1"; mkdir -p out
I=$(ffmpeg -hide_banner -i audio/mix.wav -af ebur128=framelog=quiet -f null - 2>&1 | grep -E "^\s+I:" | tail -1 | awk '{print $2}')
G=$(python3 -c "print(-14.0 - ($I))")
echo "measured $I LUFS -> gain $G dB"
ffmpeg -y -v error -i audio/mix.wav -af "volume=${G}dB,alimiter=limit=0.891:attack=5:release=50:level=false" -ar 48000 audio/master.wav
ffmpeg -y -v error -framerate 30 -i ${FRAMES:-frames}/f%04d.jpg -i audio/master.wav -map 0:v -map 1:a -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 256k -shortest -metadata title="$TITLE" -movflags +faststart "out/video.mp4"
echo "--- QA"
ffprobe -v error -show_entries format=duration:stream=width,height,r_frame_rate -of compact out/video.mp4
ffmpeg -hide_banner -i out/video.mp4 -vf "freezedetect=n=0.002:d=0.4,blackdetect=d=0.05:pix_th=0.05" -af ebur128=framelog=quiet -f null - 2>&1 | grep -E "freeze_start|freeze_dur|black_start|I:|Peak:|True peak" | head -20
ffmpeg -y -v error -i out/video.mp4 -vf "fps=1,scale=216:384,tile=9x5" -frames:v 1 out/qa_sheet.jpg
