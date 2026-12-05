@echo off
title VenturePilot AI - Launcher
cd /d C:\Users\Desktop\startup

echo ============================================================
echo   Starting VenturePilot AI (Backend on 8000 + Frontend)
echo ============================================================
echo.

:: 1. Launch Backend in its own window on port 8000
echo [1/2] Launching Backend on http://127.0.0.1:8000 ...
start "VenturePilot Backend" cmd /k "cd /d C:\Users\Desktop\startup && python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload"

:: 2. Launch Frontend in its own window
echo [2/2] Launching Frontend on http://localhost:3000 ...
start "VenturePilot Frontend" cmd /k "cd /d C:\Users\Desktop\startup\frontend && npm run dev"

echo.
echo ============================================================
echo Both servers have been launched in separate windows!
echo - Backend API: http://127.0.0.1:8000
echo - Frontend UI:  http://localhost:3000 (or http://localhost:3001)
echo ============================================================
echo.
pause
