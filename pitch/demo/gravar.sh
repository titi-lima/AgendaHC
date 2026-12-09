#!/usr/bin/env bash
set -euo pipefail
AQUI="$(cd "$(dirname "$0")" && pwd)"
APP="$AQUI/../../Framework-SETISD"
export DISPLAY="${DISPLAY_GRAVACAO:-:99}"
if [ ! -e "/tmp/.X11-unix/X${DISPLAY#:}" ]; then
  Xvfb "$DISPLAY" -screen 0 1920x1080x24 -nolisten tcp >/dev/null 2>&1 &
  sleep 2
fi
pkill -f "uvicorn src.main:app" || true
sleep 1
rm -f "$APP/data/app.db"
(cd "$APP" && nohup uv run uvicorn src.main:app --host 127.0.0.1 --port 8000 >/tmp/agendahc-backend.log 2>&1 &)
for _ in $(seq 1 40); do curl -sf -o /dev/null http://127.0.0.1:8000/api/health && break; sleep 0.5; done
BRUTO="${BRUTO:-/tmp/agendahc-bruto.mkv}"
SAIDA="$BRUTO" node "$AQUI/gravar_demo.js"
"$AQUI/montar_video.sh" "$BRUTO" "$AQUI/agendahc-demo.mp4"
