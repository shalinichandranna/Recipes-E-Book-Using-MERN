@echo off
set ROOT=%~dp0

echo Starting backend on http://localhost:3000 ...
start "Recipe Backend" powershell -NoExit -Command "cd '%ROOT%backend'; npm start"

echo Starting frontend on http://localhost:3001 ...
start "Recipe Frontend" powershell -NoExit -Command "cd '%ROOT%frontend'; $env:PORT=3001; npm start"

echo.
echo Both servers launched.
echo Frontend: http://localhost:3001
echo Backend:  http://localhost:3000
