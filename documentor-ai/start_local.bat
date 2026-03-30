@echo off
title Frontend [port 3000]
cd /d "%~dp0"

echo.
echo  Starting Frontend on http://localhost:3000
echo.

echo  Ensuring all npm packages are installed...
call npm install --legacy-peer-deps
if %errorlevel% neq 0 (
    echo  [ERROR] npm install failed.
    pause
    exit /b 1
)

echo  [OK] Packages verified
echo.

set BROWSER=none

echo  Launching React dev server...
echo.

if exist "node_modules\.bin\env-cmd.cmd" (
    node_modules\.bin\env-cmd.cmd -f .env.dev node_modules\.bin\react-scripts start
) else (
    call npx --yes env-cmd -f .env.dev react-scripts start
)

pause
