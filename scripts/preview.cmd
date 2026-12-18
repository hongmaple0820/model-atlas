@echo off
chcp 65001 >nul
setlocal
cd /d "F:\maple\model-atlas"
node "F:\maple\model-atlas\scripts\serve.mjs" docs %*
