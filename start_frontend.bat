@echo off
cd /d "%~dp0\mobile"
echo ========================================================
echo   Starting Artisan Market OKTA/9 Editorial Frontend...
echo   Opening on http://localhost:8081
echo ========================================================
npm run web
pause
