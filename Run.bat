@echo off
setlocal EnableDelayedExpansion
title Documentor AI

set "ROOT=%~dp0"
if "%ROOT:~-1%"=="\" set "ROOT=%ROOT:~0,-1%"

cls
echo.
echo  ============================================================
echo    DOCUMENTOR AI  -  ONE-CLICK STARTUP
echo  ============================================================
echo.

REM ── PREREQUISITES ────────────────────────────────────────────
echo  [1/5] Checking prerequisites...
echo.

where python >nul 2>&1
if %errorlevel% neq 0 goto :no_python
echo  [OK] Python
goto :check_node
:no_python
echo  [ERROR] Python not found. Install from https://python.org
goto :fail

:check_node
where node >nul 2>&1
if %errorlevel% neq 0 goto :no_node
echo  [OK] Node.js
goto :check_npm
:no_node
echo  [ERROR] Node.js not found. Install from https://nodejs.org
goto :fail

:check_npm
where npm >nul 2>&1
if %errorlevel% neq 0 goto :no_npm
echo  [OK] npm
goto :check_java
:no_npm
echo  [ERROR] npm not found. Reinstall Node.js.
goto :fail

:check_java
set "JAVA_OK=0"
where java >nul 2>&1
if %errorlevel% equ 0 set "JAVA_OK=1"
if "%JAVA_OK%"=="1" echo  [OK] Java - Word Processor will start
if "%JAVA_OK%"=="0" echo  [SKIP] Java not found - Word Processor skipped
echo.

REM ── PYTHON ENVIRONMENT ───────────────────────────────────────
echo  [2/5] Python environment...
echo.

if exist "%ROOT%\backend\venv\Scripts\python.exe" goto :venv_ok
echo  Creating virtual environment...
python -m venv "%ROOT%\backend\venv"
if %errorlevel% neq 0 goto :venv_fail
:venv_ok
echo  [OK] venv ready
goto :install_py

:venv_fail
echo  [ERROR] Failed to create virtual environment.
goto :fail

:install_py
echo  Installing Python packages...
"%ROOT%\backend\venv\Scripts\pip.exe" install -r "%ROOT%\backend\requirements.txt" -q --exists-action i
"%ROOT%\backend\venv\Scripts\pip.exe" install "moto[server]" "uvicorn[standard]" -q --exists-action i
echo  [OK] Python packages ready
echo.

REM ── FRONTEND PACKAGES ────────────────────────────────────────
echo  [3/5] Frontend packages...
echo.
echo  Running npm install...
cd /d "%ROOT%\documentor-ai"
call npm install --legacy-peer-deps --silent
if %errorlevel% neq 0 goto :npm_fail
cd /d "%ROOT%"
echo  [OK] npm packages ready
echo.
goto :start_services

:npm_fail
echo  [ERROR] npm install failed.
cd /d "%ROOT%"
goto :fail

REM ── START SERVICES ───────────────────────────────────────────
:start_services
echo  [4/5] Starting services...
echo.

echo  Starting Mock AWS on port 4566...
start "Mock AWS" /D "%ROOT%\mock_aws" cmd /k "%ROOT%\backend\venv\Scripts\python.exe mock_aws.py"

echo  Waiting for Mock AWS...
:wait_aws
powershell -NoProfile -Command "try{$t=New-Object Net.Sockets.TcpClient;$t.Connect('localhost',4566);$t.Close();exit 0}catch{exit 1}" >nul 2>&1
if %errorlevel% neq 0 (
    timeout /t 2 /nobreak >nul
    goto :wait_aws
)
echo  [READY] Mock AWS -- http://localhost:4566
echo.

echo  Starting Backend API on port 8000...
start "Backend API" /D "%ROOT%\backend" cmd /k start_local.bat

if "%JAVA_OK%"=="1" (
    echo  Starting Word Processor on port 8080...
    start "Word Processor" /D "%ROOT%\word_processor" cmd /k start_local.bat
)

echo  Waiting for Backend API to start...
set /a "n=0"
:wait_backend
set /a "n+=1"
if %n% gtr 90 goto :backend_ok
powershell -NoProfile -Command "try{$t=New-Object Net.Sockets.TcpClient;$t.Connect('localhost',8000);$t.Close();exit 0}catch{exit 1}" >nul 2>&1
if %errorlevel% neq 0 (
    timeout /t 2 /nobreak >nul
    goto :wait_backend
)
:backend_ok
echo  [READY] Backend API -- http://localhost:8000
echo.

echo  Starting Frontend on port 3000...
start "Frontend" /D "%ROOT%\documentor-ai" cmd /k start_local.bat

echo  Waiting for Frontend to compile and start...
set /a "n=0"
:wait_frontend
set /a "n+=1"
if %n% gtr 120 goto :all_ready
powershell -NoProfile -Command "try{$t=New-Object Net.Sockets.TcpClient;$t.Connect('localhost',3000);$t.Close();exit 0}catch{exit 1}" >nul 2>&1
if %errorlevel% neq 0 (
    timeout /t 2 /nobreak >nul
    goto :wait_frontend
)

REM ── DONE ─────────────────────────────────────────────────────
:all_ready
echo.
echo  [5/5] Done! Opening browser...
echo.
start http://localhost:3000
echo.
echo  ============================================================
echo.
echo    APP IS RUNNING AT --  http://localhost:3000
echo.
echo  ============================================================
echo   Mock AWS       :  http://localhost:4566
echo   Backend API    :  http://localhost:8000
if "%JAVA_OK%"=="1" echo   Word Processor :  http://localhost:8080
echo   Frontend       :  http://localhost:3000
echo  ============================================================
echo.
echo  Each service runs in its own window.
echo  Close those windows to stop the services.
echo.
pause
exit /b 0

:fail
echo.
echo  Startup aborted. Fix the error above and run again.
echo.
pause
exit /b 1
