@echo off
chcp 65001 >nul
title MathKAA
cd /d "%~dp0"
if not exist "klass-server\dev.mjs" (
  echo.
  echo   Aldın ZIP fayldı tolıq shıǵarıp alıń: "Extract All" / "Извлечь все".
  echo   Keyin usı fayldı shıǵarılǵan papkadan ashıń.
  echo.
  pause
  exit /b 1
)
set "NODE=node"
where node >nul 2>nul
if errorlevel 1 set "NODE=%ProgramFiles%\nodejs\node.exe"
"%NODE%" -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a>22||(a===22&&b>=13)?0:1)" >nul 2>nul
if errorlevel 1 goto nonode
"%NODE%" --disable-warning=ExperimentalWarning klass-server\dev.mjs --open
echo.
pause
exit /b 0

:nonode
echo.
echo   Node.js programması kerek (22.13 yamasa onnan jańa).
echo   Házir onıń beti ashıladı: "LTS" nusqasın júklep, ornatıń.
echo   Keyin usı fayldı qayta eki ret basıń.
echo.
start "" "https://nodejs.org/en/download"
pause
exit /b 1
