@echo off
echo ========================================
echo   Zepp Life Archive - Frontend UI
echo ========================================
echo.
echo Starting frontend on port 5173...
echo Backend must be running on port 3000!
echo.
cd /d "%~dp0packages\frontend"
call yarn dev
