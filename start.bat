@echo off
REM On Road Fix - Start when npx is not in PATH
set "NODE="
if exist "%ProgramFiles%\nodejs\node.exe" set "NODE=%ProgramFiles%\nodejs\node.exe"
if exist "%ProgramFiles(x86)%\nodejs\node.exe" set "NODE=%ProgramFiles(x86)%\nodejs\node.exe"
if exist "%LOCALAPPDATA%\Programs\node\node.exe" set "NODE=%LOCALAPPDATA%\Programs\node\node.exe"

if "%NODE%"=="" (
  echo Node.js not found. Install from https://nodejs.org and add to PATH.
  echo Or open "Node.js command prompt" from Start Menu and run: npm run start
  pause
  exit /b 1
)

cd /d "%~dp0"
if not exist "node_modules\expo\bin\cli.js" (
  echo Running npm install first...
  call "%NODE%" "node_modules\npm\bin\npm-cli.js" install
)
"%NODE%" "node_modules\expo\bin\cli.js" start %*
