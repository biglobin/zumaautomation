@echo off
chcp 65001 >nul
title 首次配置 GitHub
color 0B

echo ==========================================
echo    GitHub 首次配置向导
echo ==========================================
echo.

:: 输入 GitHub 用户名
set /p USERNAME="请输入你的 GitHub 用户名: "
set /p EMAIL="请输入你的邮箱 (或按回车使用默认): "
if "%EMAIL%"=="" set EMAIL=%USERNAME%@users.noreply.github.com

echo.
echo [配置中...]

:: 初始化
git init

:: 配置用户信息
git config user.name "%USERNAME%"
git config user.email "%EMAIL%"

:: 添加远程仓库
git remote add origin https://github.com/%USERNAME%/zumaautomation.git 2>nul
if errorlevel 1 (
    git remote set-url origin https://github.com/%USERNAME%/zumaautomation.git
)

echo.
echo ==========================================
echo    配置完成！
echo ==========================================
echo GitHub 用户名: %USERNAME%
echo 邮箱: %EMAIL%
echo 远程仓库: https://github.com/%USERNAME%/zumaautomation
echo.
echo [下一步]
echo 1. 确保已在 GitHub 创建了名为 "zumaautomation" 的仓库
echo 2. 运行 upload-to-github.bat 上传代码
echo.
pause
