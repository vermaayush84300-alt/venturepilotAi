@echo off
title VenturePilot AI Backend Server (Port 8001)
cd /d C:\Users\Desktop\startup
echo ============================================================
echo Starting VenturePilot AI Backend Server on Port 8001...
echo ============================================================
python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8001 --reload
pause
