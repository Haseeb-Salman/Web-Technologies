@echo off
cd /d "%~dp0"
pm install
if errorlevel 1 exit /b 1
npm run build:win
if errorlevel 1 exit /b 1
echo.
echo Build complete. Check the release folder for the installer.
pause
