# OpenClaw Skills 接口文档

本文档详细描述 Zuma Cron Bridge 提供的所有技能接口，用于在 OpenClaw 平台配置技能。

---

## 目录

1. [技能概览](#技能概览)
2. [start_cron - 启动定时任务](#start_cron---启动定时任务)
3. [stop_cron - 停止定时任务](#stop_cron---停止定时任务)
4. [get_cron_status - 获取任务状态](#get_cron_status---获取任务状态)
5. [list_crons - 获取任务列表](#list_crons---获取任务列表)
6. [preview_cron - 预览执行时间](#preview_cron---预览执行时间)
7. [batch_start - 批量启动任务](#batch_start---批量启动任务)
8. [batch_stop - 批量停止任务](#batch_stop---批量停止任务)
9. [错误码说明](#错误码说明)
10. [示例对话](#示例对话)

---

## 技能概览

| 技能名称 | 方法 | 端点 | 功能描述 |
|---------|------|------|---------|
| start_cron | POST | /skill/start_cron | 启动指定定时任务 |
| stop_cron | POST | /skill/stop_cron | 停止指定定时任务 |
| get_cron_status | POST | /skill/get_cron_status | 获取所有运行中任务状态 |
| list_crons | POST | /skill/list_crons | 获取所有任务列表 |
| preview_cron | POST | /skill/preview_cron | 预览任务执行时间 |
| batch_start | POST | /skill/batch_start | 批量启动多个任务 |
| batch_stop | POST | /skill/batch_stop | 批量停止多个任务 |

**基础信息：**
- **Base URL**: `http://localhost:3000`
- **Content-Type**: `application/json`
- **响应格式**: 统一 JSON 格式

---

## start_cron - 启动定时任务

启动指定的定时任务。

### OpenClaw 配置

```yaml
名称: 启动定时任务
描述: 启动指定的定时任务，如小红书发文、数据采集等
回调URL: http://localhost:3000/skill/start_cron
方法: POST
```

### 请求参数

```json
{
  "type": "object",
  "properties": {
    "cron_id": {
      "type": "string",
      "description": "任务唯一标识符",
      "examples": ["cron-xiaohongshu-post", "cron-wechat-message", "cron-data-sync"]
    },
    "name": {
      "type": "string",
      "description": "任务显示名称",
      "examples": ["小红书发图文", "微信消息处理", "数据同步"]
    },
    "pattern": {
      "type": "string",
      "description": "Cron表达式（六段式：秒 分 时 日 月 周）",
      "examples": ["*/40 */10 * * * *", "0 0 * * * *", "0 30 9 * * *"]
    },
    "relatedappid": {
      "type": "string",
      "description": "关联应用ID（可选）",
      "examples": ["route-x-4", "route-wechat-1"]
    }
  },
  "required": ["cron_id", "name", "pattern"]
}
```

### 响应示例

**成功：**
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

**失败：**
```json
{
  "success": false,
  "data": {
    "cron_id": "cron-xiaohongshu-post",
    "status": "failed",
    "message": "已有任务在执行中！"
  },
  "error": "Failed to start task"
}
```

### 使用示例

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

---

## stop_cron - 停止定时任务

停止指定的定时任务。

### OpenClaw 配置

```yaml
名称: 停止定时任务
描述: 停止正在运行的定时任务
回调URL: http://localhost:3000/skill/stop_cron
方法: POST
```

### 请求参数

```json
{
  "type": "object",
  "properties": {
    "cron_id": {
      "type": "string",
      "description": "任务唯一标识符"
    },
    "name": {
      "type": "string",
      "description": "任务名称（可选）"
    },
    "pattern": {
      "type": "string",
      "description": "Cron表达式（可选）"
    }
  },
  "required": ["cron_id"]
}
```

### 响应示例

**成功：**
```json
{
  "success": true,
  "data": {
    "cron_id": "cron-xiaohongshu-post",
    "status": "stopped",
    "message": "任务已停止"
  },
  "message": "Task stopped successfully"
}
```

**任务未运行：**
```json
{
  "success": true,
  "data": {
    "cron_id": "cron-xiaohongshu-post",
    "status": "not_running",
    "message": "任务当前未运行"
  },
  "message": "Task is not running"
}
```

### 使用示例

```bash
curl -X POST http://localhost:3000/skill/stop_cron \
  -H "Content-Type: application/json" \
  -d '{
    "cron_id": "cron-xiaohongshu-post"
  }'
```

---

## get_cron_status - 获取任务状态

获取所有运行中的定时任务状态。

### OpenClaw 配置

```yaml
名称: 获取任务状态
描述: 查看当前有哪些定时任务正在运行
回调URL: http://localhost:3000/skill/get_cron_status
方法: POST
```

### 请求参数

```json
{
  "type": "object",
  "properties": {}
}
```

### 响应示例

```json
{
  "success": true,
  "data": {
    "count": 2,
    "tasks": [
      {
        "cron_id": "cron-xiaohongshu-post",
        "name": "小红书发图文",
        "status": "in_progress"
      },
      {
        "cron_id": "cron-wechat-message",
        "name": "微信消息处理",
        "status": "not_started"
      }
    ],
    "timestamp": "2025-04-01T10:30:00"
  },
  "message": "Status retrieved successfully"
}
```

### 任务状态说明

| 状态值 | 说明 |
|-------|------|
| not_started | 未开始 |
| in_progress | 运行中 |
| completed | 已完成 |
| failed | 失败 |
| unknown | 未知 |

### 使用示例

```bash
curl -X POST http://localhost:3000/skill/get_cron_status
```

---

## list_crons - 获取任务列表

获取所有定时任务的列表（包括运行中和未运行的）。

### OpenClaw 配置

```yaml
名称: 获取任务列表
描述: 查看系统中所有定时任务
回调URL: http://localhost:3000/skill/list_crons
方法: POST
```

### 请求参数

```json
{
  "type": "object",
  "properties": {}
}
```

### 响应示例

```json
{
  "success": true,
  "data": {
    "count": 3,
    "tasks": [
      {
        "id": "cron-xiaohongshu-post",
        "name": "小红书发图文",
        "is_running": true,
        "status": "in_progress"
      },
      {
        "id": "cron-wechat-message",
        "name": "微信消息处理",
        "is_running": false,
        "status": "not_started"
      },
      {
        "id": "cron-data-sync",
        "name": "数据同步",
        "is_running": true,
        "status": "in_progress"
      }
    ]
  },
  "message": "Task list retrieved successfully"
}
```

### 使用示例

```bash
curl -X POST http://localhost:3000/skill/list_crons
```

---

## preview_cron - 预览执行时间

预览指定定时任务的下次执行时间。

### OpenClaw 配置

```yaml
名称: 预览执行时间
描述: 查看定时任务接下来会在什么时间执行
回调URL: http://localhost:3000/skill/preview_cron
方法: POST
```

### 请求参数

```json
{
  "type": "object",
  "properties": {
    "cron_id": {
      "type": "string",
      "description": "任务唯一标识符"
    },
    "pattern": {
      "type": "string",
      "description": "Cron表达式"
    }
  },
  "required": ["cron_id", "pattern"]
}
```

### 响应示例

```json
{
  "success": true,
  "data": {
    "cron_id": "cron-xiaohongshu-post",
    "pattern": "*/40 */10 * * * * *",
    "preview_count": 20,
    "next_executions": [
      "2025-04-01T10:40:00",
      "2025-04-01T11:00:00",
      "2025-04-01T11:20:00",
      "2025-04-01T11:40:00",
      "2025-04-01T12:00:00"
    ]
  },
  "message": "Schedule preview retrieved successfully"
}
```

### 使用示例

```bash
curl -X POST http://localhost:3000/skill/preview_cron \
  -H "Content-Type: application/json" \
  -d '{
    "cron_id": "cron-xiaohongshu-post",
    "pattern": "*/40 */10 * * * * *"
  }'
```

---

## batch_start - 批量启动任务

批量启动多个定时任务。

### OpenClaw 配置

```yaml
名称: 批量启动任务
描述: 同时启动多个定时任务
回调URL: http://localhost:3000/skill/batch_start
方法: POST
```

### 请求参数

```json
{
  "type": "object",
  "properties": {
    "tasks": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "cron_id": { "type": "string" },
          "name": { "type": "string" },
          "pattern": { "type": "string" },
          "relatedappid": { "type": "string" }
        },
        "required": ["cron_id", "name", "pattern"]
      }
    }
  },
  "required": ["tasks"]
}
```

### 响应示例

```json
{
  "success": true,
  "data": {
    "results": [
      {
        "cron_id": "task1",
        "success": true,
        "data": { "status": "started" }
      },
      {
        "cron_id": "task2",
        "success": true,
        "data": { "status": "started" }
      }
    ],
    "summary": {
      "total": 2,
      "success": 2,
      "failed": 0
    }
  },
  "message": "Batch operation completed: 2/2 tasks started"
}
```

### 使用示例

```bash
curl -X POST http://localhost:3000/skill/batch_start \
  -H "Content-Type: application/json" \
  -d '{
    "tasks": [
      {
        "cron_id": "cron-xiaohongshu-post",
        "name": "小红书发图文",
        "pattern": "*/40 */10 * * * * *",
        "relatedappid": "route-x-4"
      },
      {
        "cron_id": "cron-wechat-message",
        "name": "微信消息处理",
        "pattern": "0 * * * * *",
        "relatedappid": "route-wechat-1"
      }
    ]
  }'
```

---

## batch_stop - 批量停止任务

批量停止多个定时任务。

### OpenClaw 配置

```yaml
名称: 批量停止任务
描述: 同时停止多个定时任务
回调URL: http://localhost:3000/skill/batch_stop
方法: POST
```

### 请求参数

```json
{
  "type": "object",
  "properties": {
    "cron_ids": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "要停止的任务ID列表"
    }
  },
  "required": ["cron_ids"]
}
```

### 响应示例

```json
{
  "success": true,
  "data": {
    "results": [
      {
        "cron_id": "task1",
        "success": true
      },
      {
        "cron_id": "task2",
        "success": true
      }
    ],
    "summary": {
      "total": 2,
      "success": 2,
      "failed": 0
    }
  },
  "message": "Batch operation completed: 2/2 tasks stopped"
}
```

### 使用示例

```bash
curl -X POST http://localhost:3000/skill/batch_stop \
  -H "Content-Type: application/json" \
  -d '{
    "cron_ids": ["cron-xiaohongshu-post", "cron-wechat-message"]
  }'
```

---

## 错误码说明

| HTTP 状态码 | 错误类型 | 说明 |
|------------|---------|------|
| 200 | 成功 | 请求处理成功 |
| 400 | 请求参数错误 | 缺少必要参数或参数格式错误 |
| 404 | 接口不存在 | 请求的 API 端点不存在 |
| 500 | 服务器内部错误 | Qt 程序调用失败或内部错误 |

### 常见错误信息

| 错误信息 | 原因 | 解决方案 |
|---------|------|---------|
| Missing required fields | 缺少必要参数 | 检查请求参数是否完整 |
| CronManager not initialized | Qt 程序未初始化 | 确保 Zuma Robot 已启动并打开定时任务界面 |
| 已有任务在执行中 | 任务已在运行 | 先停止任务再启动，或检查任务状态 |
| 权限检查失败 | 用户无权限 | 检查登录状态和权限配置 |
| Failed to invoke triggerStartCron | 调用 Qt 方法失败 | 检查 Qt 程序状态和日志 |

---

## 示例对话

以下是用户与 OpenClaw 的对话示例：

### 启动任务

**用户**: 启动小红书发文任务

**OpenClaw**: 
- 调用 `start_cron` 技能
- 参数：`{"cron_id": "cron-xiaohongshu-post", "name": "小红书发图文", "pattern": "*/40 */10 * * * * *"}`
- 返回："小红书发图文任务已启动成功，将在每10分钟的第40秒执行"

### 停止任务

**用户**: 停止所有任务

**OpenClaw**:
- 先调用 `get_cron_status` 获取运行中任务
- 再调用 `batch_stop` 批量停止
- 返回："已停止 3 个运行中的任务"

### 查询状态

**用户**: 现在有哪些任务在运行？

**OpenClaw**:
- 调用 `get_cron_status`
- 返回："当前有 2 个任务在运行：小红书发图文、微信消息处理"

### 预览时间

**用户**: 小红书任务下次什么时候执行？

**OpenClaw**:
- 调用 `preview_cron`
- 返回："小红书发图文任务接下来将在 10:40、11:00、11:20 执行"

---

## 附录

### Cron 表达式说明

本项目使用六段式 Cron 表达式：

```
┌───────────── 秒 (0-59)
│ ┌───────────── 分钟 (0-59)
│ │ ┌───────────── 小时 (0-23)
│ │ │ ┌───────────── 日期 (1-31)
│ │ │ │ ┌───────────── 月份 (1-12)
│ │ │ │ │ ┌───────────── 星期 (0-7, 0和7都表示周日)
│ │ │ │ │ │
* * * * * *
```

### 常用表达式示例

| 表达式 | 说明 |
|-------|------|
| `*/40 */10 * * * *` | 每10分钟的第40秒 |
| `0 0 * * * *` | 每小时整点 |
| `0 30 9 * * *` | 每天上午9:30 |
| `0 0 0 * * *` | 每天午夜 |
| `*/5 * * * * *` | 每5秒 |
| `0 */5 * * * *` | 每5分钟 |

---

## 更新日志

### v2.0.0
- 适配 commons/httpserver.cpp 的 cron 任务 API
- 添加批量操作技能
- 完善错误处理和响应格式
