@echo off
chcp 65001 >nul
echo ==========================================
echo    修复 Git 远程仓库配置
echo ==========================================
echo.

echo [当前配置]
git remote -v
echo.

echo [删除旧配置]
git remote remove origin 2>nul
echo [完成] 已删除 origin
echo.

rem 设置变量
set GITHUB_USERNAME=biglobin
set REPO_NAME=zumaautomation

echo [添加新配置]
git remote add origin https://github.com/%GITHUB_USERNAME%/%REPO_NAME%.git
echo [完成] 已添加: https://github.com/%GITHUB_USERNAME%/%REPO_NAME%.git
echo.

echo [验证配置]
git remote -v
echo.

echo ==========================================
echo    配置完成！
echo ==========================================
echo.
echo 现在可以运行 upload-to-github.bat 了
echo.
pause
