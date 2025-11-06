#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

echo "==> Preparing to start backend on :5000 and frontend on :3000"

# free occupied ports (best-effort)
for p in 5000 3000; do
  PIDS=$(lsof -ti tcp:$p -sTCP:LISTEN 2>/dev/null || true)
  if [ -n "$PIDS" ]; then
    echo "-- Freeing port $p (killing: $PIDS)"
    kill -9 $PIDS >/dev/null 2>&1 || true
  fi
done

echo "==> Starting backend on :5000 and frontend on :3000"

(cd backend && npm start) &
BACK_PID=$!

trap "echo 'Shutting down...'; kill $BACK_PID >/dev/null 2>&1 || true" EXIT INT TERM

cd frontend && npm start


