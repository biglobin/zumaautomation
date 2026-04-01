# Zuma Cron Bridge

OpenClaw Skill Bridge for Zuma Robot Cron Task Management

一个用于 OpenClaw 平台与 Zuma Robot 定时任务管理系统之间的桥梁服务。

## 功能特性

- 🚀 **启动/停止定时任务** - 通过 OpenClaw 语音/指令控制任务
- 📊 **任务状态查询** - 实时查看所有运行中的任务
- 📋 **任务列表管理** - 获取所有定时任务信息
- 📅 **执行时间预览** - 预览任务的下次执行时间
- 🔄 **批量操作** - 支持批量启动/停止多个任务
- 📝 **完整日志** - 支持日志轮转和分级记录
- 🔄 **请求重试** - 自动重试机制提高稳定性
- ⚡ **生产就绪** - 支持 PM2 进程管理

## 系统架构

```
┌──────────────┐     ┌─────────────────┐     ┌──────────────────┐
│   OpenClaw   │────▶│  Zuma Cron      │────▶│  Qt HTTP Server  │
│   Platform   │     │  Bridge (3000)  │     │  (localhost:8080)│
└──────────────┘     └─────────────────┘     └──────────────────┘
                            │
                            ▼
                     ┌──────────────────┐
                     │  Zuma Robot App  │
                     │  (定时任务执行)   │
                     └──────────────────┘
```

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

```bash
cp .env.example .env
# 编辑 .env 文件，根据需要修改配置
```

### 3. 确保 Qt 程序运行

启动 Zuma Robot 应用程序，HTTP Server 会自动在 `localhost:8080` 启动。

### 4. 启动 Bridge 服务

**开发模式：**
```bash
npm run dev
```

**生产模式：**
```bash
npm start
```

**使用 PM2（推荐用于生产）：**
```bash
npm install -g pm2
npm run pm2:start
```

## API 接口

### 基础信息

| 项目 | 值 |
|-----|-----|
| Base URL | `http://localhost:3000` |
| Content-Type | `application/json` |

### 接口列表

| 接口 | 方法 | 描述 |
|-----|------|------|
| `/` | GET | 健康检查 |
| `/skill/start_cron` | POST | 启动定时任务 |
| `/skill/stop_cron` | POST | 停止定时任务 |
| `/skill/get_cron_status` | POST | 获取任务状态 |
| `/skill/list_crons` | POST | 获取任务列表 |
| `/skill/preview_cron` | POST | 预览执行时间 |
| `/skill/batch_start` | POST | 批量启动任务 |
| `/skill/batch_stop` | POST | 批量停止任务 |

### 使用示例

#### 启动任务
```bash
curl -X POST http://localhost:3000/skill/start_cron \
  -H "Content-Type: application/json" \
  -d '{
    "cron_id": "cron-xiaohongshu-post",
    "name": "小红书发图文",
    "pattern": "*/40 */10 * * * * *",
    "relatedappid": "route-x-4"
  }'
```

#### 停止任务
```bash
curl -X POST http://localhost:3000/skill/stop_cron \
  -H "Content-Type: application/json" \
  -d '{
    "cron_id": "cron-xiaohongshu-post"
  }'
```

#### 获取任务状态
```bash
curl -X POST http://localhost:3000/skill/get_cron_status
```

#### 批量启动任务
```bash
curl -X POST http://localhost:3000/skill/batch_start \
  -H "Content-Type: application/json" \
  -d '{
    "tasks": [
      {"cron_id": "task1", "name": "任务1", "pattern": "0 * * * *"},
      {"cron_id": "task2", "name": "任务2", "pattern": "30 * * * *"}
    ]
  }'
```

## 配置说明

编辑 `.env` 文件：

```ini
# Qt HTTP Server 地址
QT_SERVER_URL=http://127.0.0.1:8080

# Bridge 服务端口
BRIDGE_PORT=3000

# 请求超时时间（毫秒）
REQUEST_TIMEOUT=30000

# 日志级别: error, warn, info, debug
LOG_LEVEL=info

# 是否启用请求重试
ENABLE_RETRY=true
MAX_RETRIES=3
RETRY_DELAY=1000
```

## OpenClaw 技能配置

在 OpenClaw 平台创建以下技能：

### 技能 1: start_cron
- **名称**: 启动定时任务
- **回调 URL**: `http://localhost:3000/skill/start_cron`
- **方法**: POST

### 技能 2: stop_cron
- **名称**: 停止定时任务
- **回调 URL**: `http://localhost:3000/skill/stop_cron`
- **方法**: POST

### 技能 3: get_cron_status
- **名称**: 获取任务状态
- **回调 URL**: `http://localhost:3000/skill/get_cron_status`
- **方法**: POST

详细配置请参考 `skills/` 目录下的 JSON 文件。

## 生产环境部署

### 使用 PM2

```bash
# 安装 PM2
npm install -g pm2

# 启动服务
npm run pm2:start

# 查看状态
pm2 status

# 查看日志
pm2 logs zuma-cron-bridge

# 重启服务
npm run pm2:restart

# 停止服务
npm run pm2:stop
```

### 使用 Windows 服务

```bash
# 安装 node-windows
npm install -g node-windows

# 创建服务
npx node-windows-install

# 或使用 nssm
nssm install ZumaCronBridge "C:\Program Files\nodejs\node.exe" "index.js"
```

### 使用 Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["node", "index.js"]
```

## 日志

日志文件位于 `logs/` 目录：

- `app-YYYY-MM-DD.log` - 应用日志（按天轮转）
- `pm2-out.log` - PM2 标准输出
- `pm2-error.log` - PM2 错误输出

## 故障排查

### 无法连接到 Qt 程序

1. 确认 Zuma Robot 已启动
2. 检查 `QT_SERVER_URL` 配置是否正确
3. 测试 Qt HTTP Server:
   ```bash
   curl http://localhost:8080/cron/status
   ```

### 端口被占用

```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# 或修改 .env 中的 BRIDGE_PORT
```

### 权限问题

确保 Node.js 进程有权限访问网络端口和写入日志目录。

## 项目结构

```
zumaskills/
├── index.js                 # 主程序入口
├── package.json             # 项目配置
├── .env.example             # 环境变量示例
├── .gitignore              # Git 忽略配置
├── ecosystem.config.cjs     # PM2 配置
├── README.md               # 项目说明
├── INSTALL.md              # 安装指南
├── skills/                 # OpenClaw 技能配置
│   ├── start_cron.json
│   ├── stop_cron.json
│   ├── get_cron_status.json
│   ├── list_crons.json
│   └── preview_cron.json
└── logs/                   # 日志目录（运行时创建）
```

## 依赖版本

- Node.js >= 18.0.0
- express ^4.18.2
- node-fetch ^3.3.2
- winston ^3.11.0
- winston-daily-rotate-file ^4.7.1
- dotenv ^16.3.1

## 许可证

MIT

## 更新日志

### v2.0.0
- ✨ 适配 commons/httpserver.cpp 的 cron 任务 API
- 📝 完善日志系统，支持日志轮转
- 🔄 添加请求重试机制
- ⚡ 支持批量操作
- 📦 添加 PM2 配置
- 🔧 支持环境变量配置

### v1.0.0
- 🎉 初始版本，基础功能实现
