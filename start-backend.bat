@echo off
echo ==========================================
echo    ShopEZ - Backend Server
echo ==========================================
cd /d "%~dp0backend"
echo Starting ShopEZ Backend on port 5000...
npm run server
pause
