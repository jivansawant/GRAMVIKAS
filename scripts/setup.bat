@echo off
echo ========================================================
echo Setting up GramVikas Backend (Python 3.11+ Virtualenv)...
echo ========================================================

cd /d "%~dp0\..\backend"
if not exist "venv" (
    echo Creating Python virtual environment...
    python -m venv venv
)

echo Activating virtual environment and installing dependencies...
call .\venv\Scripts\activate.bat
python -m pip install --upgrade pip
pip install -r requirements.txt

echo Running database migrations...
alembic upgrade head

echo.
echo ========================================================
echo Setting up GramVikas Frontend (React + Vite + Tailwind)...
echo ========================================================
cd /d "%~dp0\..\frontend"
call npm install

echo.
echo ========================================================
echo Setup completed successfully!
echo To run the application, execute scripts\run.bat
echo ========================================================
pause
