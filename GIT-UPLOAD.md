# GitHub 上传指南

本文档介绍如何使用批处理文件将项目上传到 GitHub。

---

## 前置准备

1. **安装 Git**
   - 下载地址：https://git-scm.com/download/win
   - 安装时选择 "Use Git from the Windows Command Prompt"

2. **创建 GitHub 仓库**
   - 访问 https://github.com/new
   - 仓库名称：`zuma-cron-bridge`
   - 不要勾选 "Initialize this repository with a README"
   - 点击 Create repository

---

## 方法：使用批处理文件

### 方式 1：一键上传（推荐新手）

双击运行 `upload-to-github.bat`

**功能：**
- 自动初始化 Git 仓库
- 配置用户信息
- 添加所有文件
- 提交更改
- 推送到 GitHub

**使用方法：**
```
1. 双击 upload-to-github.bat
2. 按提示输入 GitHub 用户名
3. 等待上传完成
4. 如果需要登录，会弹出窗口或在命令行提示
```

### 方式 2：分步配置

如果你更喜欢分步操作：

**第一步：配置**
```
双击 setup-git.bat
输入 GitHub 用户名
输入邮箱（可选）
```

**第二步：上传**
```
双击 upload-to-github.bat
```

### 方式 3：快速更新（已上传过）

后续代码更新时，使用 `git-push.bat`：

```
双击 git-push.bat
自动添加、提交、推送更改
```

---

## 手动命令（备用）

如果批处理文件遇到问题，可以使用以下命令：

```powershell
# 进入项目目录
cd F:\SERVER_TENCENT\home\datad\nodeproject\SKILLS\zumaskills

# 初始化
git init

# 配置用户（如果未配置）
git config user.name "你的GitHub用户名"
git config user.email "你的邮箱@example.com"

# 添加文件
git add .

# 提交
git commit -m "Initial commit"

# 添加远程仓库
git remote add origin https://github.com/用户名/zuma-cron-bridge.git

# 推送
git branch -M main
git push -u origin main
```

---

## 常见问题

### 问题 1：提示 "git 不是内部或外部命令"

**解决：** Git 未安装或未添加到环境变量
1. 重新安装 Git
2. 安装时勾选 "Add to PATH"

### 问题 2：推送时要求输入密码

**解决：** 
- 输入 GitHub 密码，或
- 使用 Personal Access Token（推荐）

**创建 Token 步骤：**
1. 访问 https://github.com/settings/tokens
2. 点击 "Generate new token (classic)"
3. 勾选 `repo` 权限
4. 生成后复制 token
5. 推送时用 token 代替密码

### 问题 3：错误 "repository not found"

**解决：** 仓库不存在
1. 访问 https://github.com/new
2. 创建名为 `zuma-cron-bridge` 的仓库
3. 重新运行上传脚本

### 问题 4：错误 "remote origin already exists"

**解决：** 
```powershell
git remote remove origin
git remote add origin https://github.com/用户名/仓库名.git
```

### 问题 5：中文显示乱码

**解决：** 批处理文件已设置 `chcp 65001` (UTF-8)，如果仍乱码：
1. 在 PowerShell 中运行
2. 或修改系统区域设置为 UTF-8

---

## 验证上传

上传完成后，访问以下地址查看：

```
https://github.com/你的用户名/zuma-cron-bridge
```

你应该能看到所有文件：
- index.js
- package.json
- README.md
- SKILLS.md
- ...

---

## 后续更新代码

修改代码后，使用以下命令更新：

```powershell
git add .
git commit -m "描述你的更改"
git push
```

或使用快捷批处理文件：
```
双击 git-push.bat
```

---

## 文件说明

| 文件 | 用途 |
|-----|------|
| `upload-to-github.bat` | 一键上传（完整版） |
| `setup-git.bat` | 首次配置 Git |
| `git-push.bat` | 快速推送更新 |
| `GIT-UPLOAD.md` | 本说明文档 |

---

## 需要帮助？

如果以上方法都失败，可以使用 GitHub Desktop 图形化工具：

1. 下载：https://desktop.github.com/
2. 安装并登录
3. 点击 File → Add local repository
4. 选择本项目文件夹
5. 点击 Publish repository
