@echo off
REM start.bat - One-step launcher for Windows
REM
REM Double-click this file. It will:
REM   1. Check that Node.js is installed
REM   2. Install dependencies the first time
REM   3. Start the dashboard at http://localhost:3000

cd /d "%~dp0"

echo ================================================
echo   market-signal-engine launcher
echo ================================================

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo ERROR: Node.js is not installed.
  echo Install the LTS version from https://nodejs.org/ and run this again.
  echo.
  pause
  exit /b 1
)

for /f "delims=" %%v in ('node --version') do echo Node.js version: %%v

if not exist "node_modules" (
  echo.
  echo First run - installing dependencies ^(this needs internet, ~30s^)...
  call npm install
)

echo.
echo Starting dashboard... open http://localhost:3000 in your browser.
echo Press Ctrl+C in this window to stop it.
echo.
call npm start
pause
