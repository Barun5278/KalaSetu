@echo off
cd /d "%~dp0"
echo ========================================================
echo   Starting Artisan Market FastAPI Backend Server...
echo   Listening on http://127.0.0.1:8000
echo ========================================================
python run_backend.py
pause
