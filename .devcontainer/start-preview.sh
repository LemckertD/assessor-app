#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
pidfile=/tmp/assessor-preview.pid
if [[ -f "$pidfile" ]] && kill -0 "$(cat "$pidfile")" 2>/dev/null && grep -q 'preview-server.py' "/proc/$(cat "$pidfile")/cmdline" 2>/dev/null; then
  echo "Assessor preview draait al op http://localhost:8000"
  exit 0
fi
nohup python3 .devcontainer/preview-server.py >/tmp/assessor-preview.log 2>&1 </dev/null &
pid=$!
echo "$pid" > "$pidfile"
for i in {1..20}; do
  if ! kill -0 "$pid" 2>/dev/null; then cat /tmp/assessor-preview.log; exit 1; fi
  if curl -fsS http://127.0.0.1:8000/ >/dev/null; then
    echo "Assessor preview: http://localhost:8000"
    exit 0
  fi
  sleep 0.5
done
cat /tmp/assessor-preview.log
exit 1
