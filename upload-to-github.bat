@echo off
chcp 65001 >nul
title 上传到 GitHub
color 0A

echo ==========================================
echo    Zuma Cron Bridge - GitHub 上传工具
echo ==========================================
echo.

rem 设置 GitHub 用户名（修改这里，去掉引号）
set GITHUB_USERNAME=biglobin
set EMAIL=xxxkungfu@gmail.com

rem 检查是否已配置
if "%GITHUB_USERNAME%"=="" (
    echo [提示] 首次使用需要配置 GitHub 用户名
    set /p GITHUB_USERNAME="请输入你的 GitHub 用户名: "
    set /p EMAIL="请输入你的邮箱: "
    echo.
)

rem 检查是否已初始化 git
if not exist ".git" (
    echo [1/5] 正在初始化 Git 仓库...
    git init
    if errorlevel 1 (
        echo [错误] Git 初始化失败，请确保已安装 Git
        pause
        exit /b 1
    )
    echo [完成] Git 仓库初始化成功
) else (
    echo [1/5] Git 仓库已存在，跳过初始化
)
echo.

rem 配置用户信息（如果未配置）
echo [2/5] 检查 Git 用户信息...
git config user.name >nul 2>&1
if errorlevel 1 (
    echo [提示] 配置 Git 用户信息
    git config user.name "%GITHUB_USERNAME%"
    git config user.email "%EMAIL%"
    echo [完成] 用户信息已配置
) else (
    echo [完成] 用户信息已存在
)
echo.

rem 添加文件到暂存区
echo [3/5] 正在添加文件到暂存区...
git add .
echo [完成] 文件已添加
echo.

rem 提交更改
echo [4/5] 正在提交更改...
git commit -m "Initial commit: Zuma Cron Bridge v2.0.0" -m "Features:" -m "- Cron task management API" -m "- OpenClaw skill integration" -m "- Batch operations support" -m "- Winston logging with rotation"
if errorlevel 1 (
    echo [提示] 没有新的更改需要提交，或提交失败
) else (
    echo [完成] 更改已提交
)
echo.

rem 检查远程仓库
echo [5/5] 检查远程仓库...
git remote get-url origin >nul 2>&1
if errorlevel 1 (
    echo [提示] 添加远程仓库...
    git remote add origin https://github.com/%GITHUB_USERNAME%/zuma-cron-bridge.git
    echo [完成] 远程仓库已添加: https://github.com/%GITHUB_USERNAME%/zuma-cron-bridge
) else (
    echo [完成] 远程仓库已存在
)
echo.

rem 推送到 GitHub
echo ==========================================
echo    正在推送到 GitHub...
echo ==========================================
git branch -M main
git push -u origin main

if errorlevel 1 (
    echo.
    echo [错误] 推送失败！可能的原因：
    echo 1. 网络连接问题
    echo 2. GitHub 仓库不存在（请先创建仓库）
    echo 3. 需要登录验证
    echo.
    echo [解决步骤]
    echo 1. 访问 https://github.com/new 创建仓库
    echo 2. 仓库名称: zuma-cron-bridge
    echo 3. 重新运行此脚本
    echo.
    echo 或者使用 Personal Access Token:
    echo 1. 访问 https://github.com/settings/tokens
    echo 2. 生成 token (勾选 repo 权限)
    echo 3. 推送时用这个 token 作为密码
    echo.
    pause
    exit /b 1
)

echo.
echo ==========================================
echo    上传成功！
echo ==========================================
echo 仓库地址: https://github.com/%GITHUB_USERNAME%/zuma-cron-bridge
echo.
pause
