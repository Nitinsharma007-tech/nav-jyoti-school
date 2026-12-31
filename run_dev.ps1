# Launch both Backend and Frontend in separate PowerShell windows
Write-Host "====================================================" -ForegroundColor Cyan
Write-Host "Launching Nav Jyoti Sr. Sec. School Local Dev Suite" -ForegroundColor Yellow
Write-Host "====================================================" -ForegroundColor Cyan

$root = $PSScriptRoot

# 1. Start Backend
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\backend'; .\.venv\Scripts\Activate.ps1; `$env:PYTHONPATH='.'; uvicorn app.main:app --reload --port 8000"

Start-Sleep -Seconds 2

# 2. Start Frontend
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\frontend'; npm run dev"

# 3. Start WhatsApp Bridge
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\whatsapp-bridge'; npm start"

Write-Host ""
Write-Host "All three servers started in separate windows!" -ForegroundColor Green
Write-Host "1. Public Website:    http://localhost:5173" -ForegroundColor White
Write-Host "2. Admin Dashboard:   http://localhost:5173/admin/login" -ForegroundColor White
Write-Host "3. Swagger API Docs:  http://127.0.0.1:8000/api/docs" -ForegroundColor White
Write-Host "4. WhatsApp Bridge:   http://127.0.0.1:3001/health" -ForegroundColor White
Write-Host ""
Write-Host "Default Admin Credentials:" -ForegroundColor Yellow
Write-Host "Username: admin" -ForegroundColor White
Write-Host "Password: admin123" -ForegroundColor White
