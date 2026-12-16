@echo off
cd /d "%~dp0"
set "PATH=%PATH%;%ProgramFiles%\nodejs"
if not exist node_modules call npm install
echo.
echo Planning s'ouvre dans le navigateur. Gardez cette fenetre ouverte, fermez-la pour arreter.
echo.
call npm start
pause
