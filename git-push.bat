@echo off
chcp 65001 >nul
echo [Git] 正在推送到 GitHub...
git add .
git commit -m "update: %date% %time%"
git push origin main
echo [完成] 推送完成！
pause
