@echo off
cd /d "%~dp0"
echo Late Night Cravings is running at http://localhost:8080
echo Close this window to stop it.
start "" /b cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:8080"
python -m http.server 8080 --directory website
pause
