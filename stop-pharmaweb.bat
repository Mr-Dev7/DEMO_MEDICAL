@echo off
setlocal EnableExtensions EnableDelayedExpansion
title PharmaWeb Stop Utility

set "PROJECT_DIR=%~dp0"
if "%PROJECT_DIR:~-1%"=="\" set "PROJECT_DIR=%PROJECT_DIR:~0,-1%"
set "PORT=3000"
set "PID_FILE=%PROJECT_DIR%\storage\.pharmaweb-server.pid"
set "STOPPED=0"

echo ================================================================
echo   PharmaWeb Platform (Velanture) - Safe Shutdown
echo ================================================================
echo.

rem 1. Stop recorded launcher window process tree (if still running)
if exist "%PID_FILE%" (
    set /p SAVED_PID=<"%PID_FILE%"
    if defined SAVED_PID (
        echo [INFO] Checking recorded PharmaWeb launcher PID: !SAVED_PID!...
        tasklist /FI "PID eq !SAVED_PID!" 2>nul | find "!SAVED_PID!" >nul
        if not errorlevel 1 (
            taskkill /PID !SAVED_PID! /T /F >nul 2>&1
            if not errorlevel 1 (
                echo [OK] Stopped PharmaWeb server process tree - PID: !SAVED_PID!
                set "STOPPED=1"
            ) else (
                echo [WARN] Could not stop PID !SAVED_PID!. Check permissions.
            )
        ) else (
            echo [INFO] Recorded PID !SAVED_PID! is no longer running.
        )
    )
    del /f /q "%PID_FILE%" >nul 2>&1
)

rem 2. Check port 3000 ONLY if it belongs to pharmaweb-platform
powershell -NoProfile -Command ^
  "$conns = Get-NetTCPConnection -LocalPort %PORT% -State Listen -ErrorAction SilentlyContinue; " ^
  "foreach ($c in $conns) { " ^
  "  $pidVal = $c.OwningProcess; " ^
  "  $proc = Get-CimInstance Win32_Process -Filter ('ProcessId=' + $pidVal) -ErrorAction SilentlyContinue; " ^
  "  if ($proc -and ($proc.CommandLine -match 'pharmaweb-platform' -or $proc.CommandLine -match 'next dev' -or $proc.CommandLine -match 'next start')) { " ^
  "    try { " ^
  "      $h = Invoke-RestMethod -Uri 'http://localhost:%PORT%/api/health' -TimeoutSec 2; " ^
  "      if ($h.service -eq 'pharmaweb-platform') { " ^
  "        Write-Host ('[INFO] Stopping PharmaWeb listener PID ' + $pidVal + '...'); " ^
  "        Stop-Process -Id $pidVal -Force -ErrorAction SilentlyContinue; " ^
  "        exit 0; " ^
  "      } " ^
  "    } catch { } " ^
  "  } " ^
  "}; exit 1"

if !errorlevel! EQU 0 (
    echo [OK] Stopped active PharmaWeb listener on port %PORT%.
    set "STOPPED=1"
)

if "%STOPPED%"=="0" (
    echo [INFO] No running PharmaWeb server was found on port %PORT%.
    echo Unrelated Node.js processes were left untouched.
) else (
    echo.
    echo [OK] PharmaWeb stopped safely. Unrelated Node.js processes were not affected.
)

echo.
if not defined PHARMAWEB_NO_PAUSE (
    pause
)
exit /b 0
