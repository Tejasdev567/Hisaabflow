@echo off
title HisaabFlow - Voice Counter Prototype
echo Starting HisaabFlow on http://localhost:3000 ...
cd /d "C:\Users\trpat\.gemini\antigravity\scratch\hisaabflow"
start "" /b cmd /c "timeout /t 3 /nobreak >nul && start http://localhost:3000"
npm run dev
pause
