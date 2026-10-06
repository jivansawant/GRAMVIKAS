#!/usr/bin/env bash
set -e

DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" >/dev/null 2>&1 && pwd )"

echo "========================================================"
echo "Setting up GramVikas Backend (Python 3.11+ Virtualenv)..."
echo "========================================================"

cd "$DIR/../backend"
if [ ! -d "venv" ]; then
    echo "Creating Python virtual environment..."
    python3 -m venv venv
fi

echo "Activating virtual environment and installing dependencies..."
source venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt

echo "Running database migrations..."
alembic upgrade head

echo ""
echo "========================================================"
echo "Setting up GramVikas Frontend (React + Vite + Tailwind)..."
echo "========================================================"
cd "$DIR/../frontend"
npm install

echo ""
echo "========================================================"
echo "Setup completed successfully!"
echo "To run the application, execute ./scripts/run.sh"
echo "========================================================"
