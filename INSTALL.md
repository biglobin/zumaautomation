:

如果你还没有项目代码：
```bash
# 如果是 git 仓库
git clone <repository-url>
cd zumaskills

# 或者直接解压下载的项目文件夹
cd path/to/zumaskills
```

### 步骤 2: 安装依赖

```bash
npm install
```

**安装成功后会生成 `node_modules` 目录**

### 步骤 3: 配置环境变量

```bash
# 复制示例配置文件
cp .env.example .env

# 编辑配置文件（Windows 使用记事本或其他编辑器）
notepad .env
```

**默认配置说明：**

```ini
# Qt HTTP Server 地址（确保 Zuma Robot 运行在这个地址）
QT_SERVER_URL=http://127.0.0.1:8080

# Bridge 服务端口
BRIDGE_PORT=3000

# 请求超时时间（毫秒）
REQUEST_TIMEOUT=30000

# 日志级别: error, warn, info, debug
LOG_LEVEL=info

# 是否启用请求重试（生产环境建议开启）
ENABLE_RETRY=true
MAX_RETRIES=3
RETRY_DELAY=1000
```

---

## 配置 OpenClaw

### 方式一：通过 OpenClaw 控制台（推荐）

#### 1. 登录 OpenClaw 平台
访问 https://platform.openclaw.com 并登录

#### 2. 创建技能

在 OpenClaw 控制台创建以下技能：

**技能 1: 启动定时任务 (start_cron)**
- 进入"技能管理" → "创建技能"
- 填写以下信息：
  ```
  技能名称：启动定时任务
  描述：启动指定的定时任务
  回调 URL: http://localhost:3000/skill/start_cron
  方法：POST
  ```
- 参数配置：
  ```json
  {
    "type": "object",
    "properties": {
      "cron_id": { "type": "string" },
      "name": { "type": "string" },
      "pattern": { "type": "string" },
      "relatedappid": { "type": "string" }
    },
    "required": ["cron_id", "name", "pattern"]
  }
  ```

**技能 2: 停止定时任务 (stop_cron)**
```
技能名称：停止定时任务
描述：停止指定的定时任务
回调 URL: http://localhost:3000/skill/stop_cron
方法：POST
```
参数配置：
```json
{
  "type": "object",
  "properties": {
    "cron_id": { "type": "string" }
  },
  "required": ["cron_id"]
}
```

**技能 3: 获取任务状态 (get_cron_status)**
```
技能名称：获取任务状态
描述：获取所有定时任务的运行状态
回调 URL: http://localhost:3000/skill/get_cron_status
方法：POST
```

**技能 4: 获取任务列表 (list_crons)**
```
技能名称：获取任务列表
描述：获取所有定时任务列表
回调 URL: http://localhost:3000/skill/list_crons
方法：POST
```

**技能 5: 预览执行时间 (preview_cron)**
```
技能名称：预览执行时间
描述：预览定时任务的下次执行时间
回调 URL: http://localhost:3000/skill/preview_cron
方法：POST
```
参数配置：
```json
{
  "type": "object",
  "properties": {
    "cron_id": { "type": "string" },
    "pattern": { "type": "string" }
  },
  "required": ["cron_id", "pattern"]
}
```

#### 3. 保存并启用技能
- 点击"保存"按钮
- 将技能状态设置为"启用"

### 方式二：使用配置文件批量导入

参考 `skills/` 目录下的 JSON 配置文件，复制内容到 OpenClaw 控制台。

---

## 启动服务

### 步骤 1: 确保 Zuma Robot 已运行

在启动 Bridge 服务之前，确保 Zuma Robot 应用程序已经在运行，并且 HTTP Server 监听在 `http://127.0.0.1:8080`。

**测试 Qt HTTP Server：**
```bash
curl http://localhost:8080/cron/status
```

### 步骤 2: 启动 Bridge 服务

**开发模式（带热重载）：**
```bash
npm run dev
```

**生产模式：**
```bash
npm start
```

**使用 PM2（推荐用于生产环境）：**
```bash
# 安装 PM2（如果尚未安装）
npm install -g pm2

# 启动服务
npm run pm2:start

# 查看状态
pm2 status

# 查看日志
pm2 logs zuma-cron-bridge
```

**启动成功的标志：**
```
========================================
Zuma Cron Bridge Service Started
========================================
Port: 3000
Qt Server: http://127.0.0.1:8080
Log Level: info
Retry Enabled: true
========================================
```

### 步骤 3: 验证服务运行

打开浏览器访问：
```
http://localhost:3000
```

应该看到：
```json
{
  "success": true,
  "data": {
    "service": "Zuma Cron Bridge",
    "version": "2.0.0",
    "qt_server": "http://127.0.0.1:8080"
  },
  "message": "Service is running"
}
```

---

## 测试验证

### 测试 1: 健康检查

```bash
curl http://localhost:3000
```

### 测试 2: 启动任务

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

**预期响应：**
```json
{
  "success": true,
  "data": {
    "cron_id": "cron-xiaohongshu-post",
    "status": "started",
    "message": "任务启动成功"
  },
  "message": "Task started successfully"
}
```

### 测试 3: 获取任务状态

```bash
curl -X POST http://localhost:3000/skill/get_cron_status
```

### 测试 4: 停止任务

```bash
curl -X POST http://localhost:3000/skill/stop_cron \
  -H "Content-Type: application/json" \
  -d '{"cron_id": "cron-xiaohongshu-post"}'
```

### 测试 5: 批量操作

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

---

## 生产环境部署

### 使用 PM2 部署

```bash
# 1. 安装 PM2
npm install -g pm2

# 2. 配置环境变量（生产环境）
set NODE_ENV=production
set LOG_LEVEL=warn

# 3. 启动服务
npm run pm2:start

# 4. 保存 PM2 配置
pm2 save

# 5. 设置开机自启
pm2 startup

# 常用命令
pm2 status                    # 查看状态
pm2 logs zuma-cron-bridge     # 查看日志
pm2 restart zuma-cron-bridge  # 重启服务
pm2 stop zuma-cron-bridge     # 停止服务
```

### 使用 Windows 服务部署

```bash
# 安装 node-windows
npm install -g node-windows

# 安装为 Windows 服务
npx qckwinsvc --name "ZumaCronBridge" --description "Zuma Robot Cron Bridge Service" --script index.js --startImmediately
```

或使用 nssm：
```bash
nssm install ZumaCronBridge
# 在 GUI 中配置：
# Path: C:\Program Files\nodejs\node.exe
# Startup directory: F:\SERVER_TENCENT\home\datad\nodeproject\SKILLS\zumaskills
# Arguments: index.js
```

### 使用 Docker 部署

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["node", "index.js"]
```

构建并运行：
```bash
docker build -t zuma-cron-bridge .
docker run -d -p 3000:3000 --env-file .env --name zuma-bridge zuma-cron-bridge
```

---

## 故障排查

### 问题 1: npm install 失败

**错误信息**: 权限错误或网络超时

**解决方案**：
```bash
# 清除 npm 缓存
npm cache clean --force

# 使用国内镜像
npm config set registry https://registry.npmmirror.com

# 重新安装
npm install
```

### 问题 2: 端口 3000 被占用

**错误信息**: Error: listen EADDRINUSE: address already in use :::3000

**解决方案**：
```bash
# Windows - 查找占用端口的进程
netstat -ano | findstr :3000

# 杀死进程（替换 PID 为实际进程 ID）
taskkill /PID <PID> /F

# 或者修改 .env 中的 BRIDGE_PORT
```

### 问题 3: 无法连接 Qt 程序

**错误信息**: 请求失败或超时

**检查清单**：
- [ ] Zuma Robot 是否已启动？
- [ ] Zuma Robot 是否监听 `http://127.0.0.1:8080`？
- [ ] 防火墙是否阻止了连接？

**测试 Qt 程序**：
```bash
curl http://127.0.0.1:8080/cron/status
```

### 问题 4: OpenClaw 无法调用技能

**检查清单**：
- [ ] Bridge 服务是否在运行？
- [ ] 回调 URL 是否正确配置？
- [ ] 技能是否在 OpenClaw 中启用？
- [ ] 本地服务是否可以被外网访问？（可能需要内网穿透工具如 ngrok）

**使用 ngrok 暴露本地服务**：
```bash
# 安装 ngrok
npm install -g ngrok

# 启动 ngrok
ngrok http 3000
```

然后在 OpenClaw 中使用 ngrok 提供的公网 URL。

### 问题 5: 日志文件不生成

**解决方案**：
```bash
# 创建 logs 目录
mkdir logs

# 检查写入权限
# 确保 Node.js 进程有权限写入 logs 目录
```

---

## 性能优化

### 日志优化

生产环境建议设置：
```ini
LOG_LEVEL=warn  # 只记录警告和错误
```

### 连接优化

如果 Qt 程序响应较慢：
```ini
REQUEST_TIMEOUT=60000  # 增加超时时间到 60 秒
ENABLE_RETRY=true      # 启用重试
MAX_RETRIES=5          # 最多重试 5 次
```

---

## 常见问题解答

### Q: 可以在生产环境使用吗？

A: 可以，但需要：
- 使用 HTTPS（通过反向代理如 Nginx）
- 添加身份验证
- 部署到云服务器或使用内网穿透
- 使用 PM2 或 Docker 管理进程

### Q: 如何添加更多技能？

A: 
1. 在 `skills/` 目录创建新的 JSON 配置文件
2. 在 `index.js` 中添加对应的路由处理
3. 在 OpenClaw 控制台注册新技能

### Q: 服务可以后台运行吗？

A: 可以使用以下工具：
- **PM2**: `npm run pm2:start`
- **Windows 服务**: 使用 node-windows 或 nssm
- **Docker**: 容器化部署

### Q: 如何查看日志？

A: 
```bash
# 实时查看日志
tail -f logs/app-$(date +%Y-%m-%d).log

# 使用 PM2
pm2 logs zuma-cron-bridge

# 搜索特定内容
grep "error" logs/app-*.log
```

### Q: 如何更新配置？

A: 修改 `.env` 文件后，需要重启服务：
```bash
npm run pm2:restart
# 或
pm2 restart zuma-cron-bridge
```

---

## 📞 技术支持

如果遇到问题：
1. 检查本指南的故障排查部分
2. 查看项目 README.md
3. 查看日志文件 `logs/` 目录
4. 联系项目维护者

---

## 📄 许可证

MIT

---

## 更新历史

### v2.0.0 (2024-XX-XX)
- 适配 commons/httpserver.cpp 的 cron 任务 API
- 完善日志系统，支持日志轮转
- 添加请求重试机制
- 支持批量操作
- 添加 PM2 配置
- 支持环境变量配置

### v1.0.0 (2024-XX-XX)
- 初始版本
