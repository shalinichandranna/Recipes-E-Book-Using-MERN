# Run from project root: .\start-project.ps1
$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "Starting backend on http://localhost:3000 ..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$projectRoot\\backend'; npm start"

Write-Host "Starting frontend on http://localhost:3001 ..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$projectRoot\\frontend'; $env:PORT=3001; npm start"

Write-Host "Both servers launched in new terminal windows."
Write-Host "Frontend: http://localhost:3001"
Write-Host "Backend:  http://localhost:3000"
