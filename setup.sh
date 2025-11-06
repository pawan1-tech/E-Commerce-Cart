#!/usr/bin/env bash
set -euo pipefail

echo "==> Setting up Vibe Commerce mock e-commerce app"

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

if [ -d "backend" ]; then
  echo "-- Installing backend dependencies"
  cd backend
  npm install
  if [ -f "env.example" ] && [ ! -f ".env" ]; then
    cp env.example .env || true
  fi
  cd - >/dev/null
fi

if [ -d "frontend" ]; then
  echo "-- Installing frontend dependencies"
  cd frontend
  npm install
  cd - >/dev/null
fi

chmod +x start.sh || true

echo "==> Setup complete. Configure backend/.env if needed, then run ./start.sh"


