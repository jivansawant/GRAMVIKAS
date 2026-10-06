@echo off
echo ========================================================
echo Starting GramVikas Backend and Frontend
echo ========================================================

start "GramVikas Backend (FastAPI)" cmd /k "cd /d %~dp0\..\backend && call .\venv\Scripts\activate.bat && uvicorn app.main:app --reload --host 127.0.0.1 --port 8000"
start "GramVikas Frontend (Vite React)" cmd /k "cd /d %~dp0\..\frontend && npm run dev"

echo.
echo FastAPI Backend running at: http://127.0.0.1:8000 (API Docs at http://127.0.0.1:8000/docs)
echo React Frontend running at:  http://localhost:5173
echo ========================================================
