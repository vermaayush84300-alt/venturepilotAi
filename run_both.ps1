Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "   Starting VenturePilot AI (Backend on 8001 + Frontend)" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""

# 1. Start Backend on port 8001
Write-Host "[1/2] Starting Backend Server on http://127.0.0.1:8001 ..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'C:\Users\Desktop\startup'; python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8001 --reload"

# 2. Start Frontend
Write-Host "[2/2] Starting Frontend Next.js Dev Server ..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'C:\Users\Desktop\startup\frontend'; npm run dev"

Write-Host ""
Write-Host "============================================================" -ForegroundColor Green
Write-Host "Both servers launched successfully!" -ForegroundColor Green
Write-Host "- Backend API: http://127.0.0.1:8001" -ForegroundColor Green
Write-Host "- Web App:     http://localhost:3000 (or 3001)" -ForegroundColor Green
Write-Host "============================================================" -ForegroundColor Green
