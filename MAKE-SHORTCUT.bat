@echo off
cd /d "%~dp0"
if not exist node_modules call npm install
powershell -NoProfile -ExecutionPolicy Bypass -File tools\make-shortcut.ps1
pause
