@echo off
cd /d "%~dp0"
echo Installing LibraDesk dependencies...
call npm install
if errorlevel 1 (
  echo Dependency installation failed. Please install Node.js LTS and try again.
  pause
  exit /b 1
)
echo Launching LibraDesk...
call npm start
