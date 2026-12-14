@echo off
start "Servidor IDTV" cmd /k "cd /d C:\Users\Navarro\centro_custos\backend && node server.js"
start "Frontend IDTV" cmd /k "cd /d C:\Users\Navarro\centro_custos\frontend && npm run dev"
start "Tunel Ngrok IDTV" cmd /k "ngrok http 3001 --url https://crawfish-prancing-prowess.ngrok-free.dev"
timeout /t 3 > nul
start http://localhost:5173

