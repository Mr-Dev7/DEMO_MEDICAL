@echo off
setlocal EnableExtensions EnableDelayedExpansion
title PharmaWeb Local Launcher

rem Resolve project root relative to this BAT file (handles spaces in path)
set "PROJECT_DIR=%~dp0"
if "%PROJECT_DIR:~-1%"=="\" set "PROJECT_DIR=%PROJECT_DIR:~0,-1%"
set "PORT=3000"
set "APP_URL=http://localhost:%PORT%"
set "HEALTH_URL=%APP_URL%/api/health"
set "PID_FILE=%PROJECT_DIR%\storage\.pharmaweb-server.pid"

echo ================================================================
echo   PharmaWeb Platform (Velanture) - Local Demo Launcher
echo ================================================================
echo Project folder: "%PROJECT_DIR%"
echo Mode          : Demo (file-backed store, no MySQL/Docker needed)
echo.

rem 1. Verify project files
if not exist "%PROJECT_DIR%\package.json" (
    echo [ERROR] package.json not found in "%PROJECT_DIR%".
    echo Please run this file from the root of the pharmaweb-platform project.
    echo.
    pause
    exit /b 1
)

rem 2. Verify Node.js and npm
where node >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed or not in PATH.
    echo Download Node.js LTS from: https://nodejs.org/
    echo.
    pause
    exit /b 1
)
where npm >nul 2>&1
if errorlevel 1 (
    echo [ERROR] npm is not installed or not in PATH.
    echo Reinstall Node.js LTS from: https://nodejs.org/
    echo.
    pause
    exit /b 1
)

for /f "delims=" %%v in ('node -v') do set "NODE_VER=%%v"
for /f "delims=" %%v in ('npm -v') do set "NPM_VER=%%v"
echo [OK] Node.js %NODE_VER% / npm %NPM_VER% detected.

rem 3. Verify dependencies
if not exist "%PROJECT_DIR%\node_modules" (
    echo [INFO] Dependencies not found. Installing with npm install --legacy-peer-deps...
    pushd "%PROJECT_DIR%"
    call npm install --legacy-peer-deps
    if errorlevel 1 (
        popd
        echo.
        echo [ERROR] Failed to install dependencies. Check your internet connection or npm permissions.
        pause
        exit /b 1
    )
    popd
    echo [OK] Dependencies installed.
) else (
    echo [OK] Project dependencies found.
)

rem 4. Ensure storage directory exists
if not exist "%PROJECT_DIR%\storage" (
    mkdir "%PROJECT_DIR%\storage" 2>nul
    if errorlevel 1 (
        echo [ERROR] Could not create storage folder. Check folder write permissions.
        pause
        exit /b 1
    )
)

rem 5. Check if port 3000 is already occupied
set "PORT_PID="
for /f "tokens=5" %%p in ('netstat -ano ^| findstr /R /C:":%PORT% .*LISTENING"') do (
    if not defined PORT_PID set "PORT_PID=%%p"
)

if defined PORT_PID (
    powershell -NoProfile -Command "try { $r = Invoke-RestMethod -Uri '%HEALTH_URL%' -TimeoutSec 3; if ($r.service -eq 'pharmaweb-platform') { exit 0 } else { exit 2 } } catch { exit 1 }"
    if !errorlevel! EQU 0 (
        echo.
        echo [INFO] PharmaWeb is already running on port %PORT% - PID: !PORT_PID!
        echo Opening browser without starting a duplicate server...
        echo.
        goto :SHOW_URLS
    ) else (
        echo.
        echo [ERROR] Port %PORT% is already occupied by another process - PID: !PORT_PID!
        echo Please stop that application or free port %PORT% before starting PharmaWeb.
        echo.
        pause
        exit /b 1
    )
)

rem 6. Start PharmaWeb dev server in its own window with demo-mode env vars
echo [INFO] Starting PharmaWeb demo server in a separate window...
powershell -NoProfile -Command ^
  "$env:DEMO_MODE='true'; $env:COOKIE_SECURE='false'; $env:NEXT_PUBLIC_APP_URL='%APP_URL%'; " ^
  "$p = Start-Process -FilePath 'cmd.exe' -ArgumentList '/k title PharmaWeb Demo Server && npm run dev -- -p %PORT%' -WorkingDirectory '%PROJECT_DIR%' -PassThru; " ^
  "Set-Content -Path '%PID_FILE%' -Value $p.Id -Encoding ASCII"

if errorlevel 1 (
    echo [ERROR] Failed to launch PharmaWeb server window. Check Windows permissions.
    pause
    exit /b 1
)

rem 7. Wait for server health endpoint (up to 60 seconds)
echo [INFO] Waiting for PharmaWeb to become ready at %APP_URL% ...
set "READY=0"
for /l %%i in (1,1,30) do (
    powershell -NoProfile -Command "try { $r = Invoke-RestMethod -Uri '%HEALTH_URL%' -TimeoutSec 2; if ($r.service -eq 'pharmaweb-platform') { exit 0 } else { exit 1 } } catch { exit 1 }"
    if !errorlevel! EQU 0 (
        set "READY=1"
        goto :SERVER_READY
    )
    powershell -NoProfile -Command "Start-Sleep -Seconds 2"
)

:SERVER_READY
if "%READY%"=="0" (
    echo.
    echo [ERROR] Server did not respond at %HEALTH_URL% within 60 seconds.
    echo Check the "PharmaWeb Demo Server" terminal window for startup errors.
    echo.
    pause
    exit /b 1
)

echo.
echo [OK] PharmaWeb Demo Server is running!

:SHOW_URLS
echo.
echo ----------------------------------------------------------------
echo   Public Website        : %APP_URL%
echo   Pharmacy Admin        : %APP_URL%/admin/login
echo   Velanture Super Admin : %APP_URL%/super-admin/login
echo ----------------------------------------------------------------
echo.
echo To stop PharmaWeb safely, double-click: stop-pharmaweb.bat
echo.

if not defined PHARMAWEB_NO_BROWSER (
    start "" "%APP_URL%"
)

if not defined PHARMAWEB_NO_PAUSE (
    pause
)
exit /b 0
