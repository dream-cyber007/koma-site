@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Запуск локального хостинга KOMA на http://localhost:8080/ ...
start "" "http://localhost:8080/"
python server.py
pause
