@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo 正在启动 DungeonCraft 3D (Three.js + KayKit GLB + UnrealBloom) 预告片本地预览服务 (端口 8766)...
start "" "http://localhost:8766"
node server.mjs
pause
