#!/usr/bin/env bash
set -euo pipefail
ENTRADA="${1:-bruto.mkv}"
SAIDA="${2:-agendahc-demo.mp4}"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$ENTRADA")
FIM=$(python3 -c "print(max(0, $DUR - 0.8))")
ffmpeg -y -loglevel error -i "$ENTRADA" \
  -vf "fps=30,format=yuv420p,fade=t=in:st=0:d=0.5,fade=t=out:st=${FIM}:d=0.8" \
  -c:v libx264 -preset slow -crf 26 -tune stillimage -profile:v high -movflags +faststart -an "$SAIDA"
ffprobe -v error -show_entries stream=width,height,r_frame_rate,codec_name -show_entries format=duration,size -of default=nw=1 "$SAIDA"
