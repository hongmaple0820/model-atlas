@echo off
chcp 65001 >nul
setlocal
cd /d "F:\maple\model-atlas"
node "F:\maple\model-atlas\scripts\release.mjs" --target=cloudflare %*
set EXITCODE=%ERRORLEVEL%
if "%~1"=="" pause
exit /b %EXITCODE%
