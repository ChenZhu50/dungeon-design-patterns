@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo 正在启动 DungeonCraft 3D (Three.js + KayKit GLB + UnrealBloom) 本地预览服务...
start "" "http://localhost:8765"
node server.mjs
pause
