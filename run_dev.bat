@echo off
title Nav Jyoti School - Local Server Launcher
echo ====================================================
echo Starting Nav Jyoti Sr. Sec. School Local Environment
echo ====================================================

echo Starting Backend API Server (Port 8000)...
start "Nav Jyoti Backend (Port 8000)" cmd /k "cd /d %~dp0backend && .venv\Scripts\activate && set PYTHONPATH=. && uvicorn app.main:app --reload --port 8000"

timeout /t 2 /nobreak >nul

echo Starting Frontend Dev Server (Port 5173)...
start "Nav Jyoti Frontend (Port 5173)" cmd /k "cd /d %~dp0frontend && npm run dev"

timeout /t 1 /nobreak >nul

echo Starting WhatsApp Bridge (Port 3001)...
start "Nav Jyoti WhatsApp Bridge (Port 3001)" cmd /k "cd /d %~dp0whatsapp-bridge && npm start"

echo.
echo ====================================================
echo Servers are launching in separate windows!
echo - School Website:   http://localhost:5173
echo - Admin Portal:     http://localhost:5173/admin/login
echo - API Documentation: http://127.0.0.1:8000/api/docs
echo - WhatsApp Bridge:  http://127.0.0.1:3001/health
echo Admin Credentials:  admin / admin123
echo ====================================================
pause
