@echo off
echo ========================================
echo   Zepp Life Archive - Backend API
echo ========================================
echo.
echo Building backend (TypeScript)...
cd /d "%~dp0"
call yarn build:backend
if errorlevel 1 (
    echo Build failed!
    pause
    exit /b 1
)
echo.
echo Starting backend server on port 3000...
echo.
node packages\backend\dist\server\api.js
