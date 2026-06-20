@echo off
echo ==========================================
echo    ShopEZ - Starting MongoDB Service
echo ==========================================

:: Create data directory if needed
if not exist "C:\data\db" mkdir "C:\data\db"

:: Start MongoDB (requires admin if service not set up)
echo Starting MongoDB...
"C:\Program Files\MongoDB\Server\7.0\bin\mongod.exe" --dbpath "C:\data\db" --bind_ip 127.0.0.1

echo MongoDB stopped.
pause
