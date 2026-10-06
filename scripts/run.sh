#!/usr/bin/env bash
DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" >/dev/null 2>&1 && pwd )"

echo "========================================================"
echo "Starting GramVikas Backend and Frontend"
echo "========================================================"

(cd "$DIR/../backend" && source venv/bin/activate && uvicorn app.main:app --reload --host 127.0.0.1 --port 8000) &
BACKEND_PID=$!

(cd "$DIR/../frontend" && npm run dev) &
FRONTEND_PID=$!

trap "kill $BACKEND_PID $FRONTEND_PID" EXIT

echo "FastAPI Backend running at: http://127.0.0.1:8000 (Docs at /docs)"
echo "React Frontend running at:  http://localhost:5173"

wait
