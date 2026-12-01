@echo off
title Sistema de Centro de Custos - IDTV
echo Iniciando o Servidor do Banco de Dados (Backend)...
start "Servidor Banco SQLite - IDTV" cmd /k "cd /d "%~dp0backend" && node server.js"

timeout /t 2 /nobreak >nul

echo Iniciando a Tela do Sistema na Rede (Frontend)...
start "Tela do Sistema - IDTV" cmd /k "cd /d "%~dp0frontend" && npm run dev -- --host --bypass-lock"

timeout /t 3 /nobreak >nul

echo Abrindo o sistema no navegador...
start http://localhost:5173/

echo.
echo Tudo pronto! Mantenha as duas janelas pretas abertas enquanto usar o sistema.
pause
