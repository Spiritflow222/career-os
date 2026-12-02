@echo off
cd /d "%~dp0"
title Career OS
echo.
echo   Career OS starting ...
echo.
where node >nul 2>nul
if errorlevel 1 goto nonode
where curl >nul 2>nul
if errorlevel 1 goto nocurl
curl -s -o nul --max-time 2 http://localhost:8080/api/health >nul 2>&1
if not errorlevel 1 goto open8080
curl -s -o nul --max-time 2 http://localhost:8081/api/health >nul 2>&1
if not errorlevel 1 goto open8081
start "" /min node server.js
ping -n 6 127.0.0.1 >nul
curl -s -o nul --max-time 2 http://localhost:8080/api/health >nul 2>&1
if not errorlevel 1 goto open8080
curl -s -o nul --max-time 2 http://localhost:8081/api/health >nul 2>&1
if not errorlevel 1 goto open8081
echo   [ERROR] Server did not start. Please send this window to the assistant.
echo.
pause
exit /b 1

:nocurl
start "" /min node server.js
ping -n 6 127.0.0.1 >nul
start "" http://localhost:8080/index.html
exit /b 0

:nonode
echo   [ERROR] Node.js not found. Install it from https://nodejs.org
echo.
pause
exit /b 1

:open8080
start "" http://localhost:8080/index.html
exit /b 0

:open8081
start "" http://localhost:8081/index.html
exit /b 0
