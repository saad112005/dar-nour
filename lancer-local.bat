@echo off
REM Lance le back (port 4000) et le front (port 3000) dans deux fenetres
cd /d "%~dp0"
start "BACK - API Express (4000)" cmd /k "cd back && npm install && npm run dev"
start "FRONT - Next.js (3000)" cmd /k "cd front && npm install && npm run dev"
