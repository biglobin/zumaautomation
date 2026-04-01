import express from 'express';
import fetch from 'node-fetch';
import winston from 'winston';
import 'winston-daily-rotate-file';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// 加载环境变量
dotenv.config({ path: join(__dirname, '.env') });

// ==================== 配置 ====================
const CONFIG = {
    // HTTP Server 配置
    QT_SERVER: process.env.QT_SERVER_URL || 'http://127.0.0.1:8080',
    
    // Bridge 服务端口
    PORT: parseInt(process.env.BRIDGE_PORT) || 3000,
    
    // 请求超时时间（毫秒）
    TIMEOUT: parseInt(process.env.REQUEST_TIMEOUT) || 30000,
    
    // 日志级别
    LOG_LEVEL: process.env.LOG_LEVEL || 'info',
    
    // 是否启用请求重试
    ENABLE_RETRY: process.env.ENABLE_RETRY === 'true',
    MAX_RETRIES: parseInt(process.env.MAX_RETRIES) || 3,
    RETRY_DELAY: parseInt(process.env.RETRY_DELAY) || 1000,
};

// ==================== 日志配置 ====================
const transport = new winston.transports.DailyRotateFile({
    filename: 'logs/app-%DATE%.log',
    datePattern: 'YYYY-MM-DD',
    zippedArchive: true,
    maxSize: '20m',
    maxFiles: '14d'
});

const logger = winston.createLogger({
    level: CONFIG.LOG_LEVEL,
    format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        winston.format.splat(),
        winston.format.json()
    ),
    defaultMeta: { service: 'zuma-cron-bridge' },
    transports: [
        transport,
        new winston.transports.Console({
            format: winston.format.combine(
                winston.format.colorize(),
                winston.format.simple()
            )
        })
    ]
});

// ==================== Express 应用 ====================
const app = express();

// 中间件
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 请求日志中间件
app.use((req, res, next) => {
    logger.info(`${req.method} ${req.path}`, {
        ip: req.ip,
        userAgent: req.get('user-agent')
    });
    next();
});

// ==================== 工具函数 ====================

/**
 * 发送 HTTP 请求到 Qt 程序
 * @param {string} endpoint - API 端点
 * @param {string} method - HTTP 方法
 * @param {object} body - 请求体
 * @returns {Promise<object>}
 */
async function callQtServer(endpoint, method = 'GET', body = null) {
    const url = `${CONFIG.QT_SERVER}${endpoint}`;
    const options = {
        method,
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        timeout: CONFIG.TIMEOUT
    };
    
    if (body && (method === 'POST' || method === 'PUT')) {
        options.body = JSON.stringify(body);
    }
    
    let lastError;
    const retries = CONFIG.ENABLE_RETRY ? CONFIG.MAX_RETRIES : 1;
    
    for (let i = 0; i < retries; i++) {
        try {
            logger.debug(`Request to Qt: ${method} ${url}`, { attempt: i + 1 });
            
            const response = await fetch(url, options);
            const data = await response.json();
            
            logger.debug(`Response from Qt: ${response.status}`, { data });
            
            return {
                success: response.ok,
                status: response.status,
                data: data
            };
        } catch (error) {
            lastError = error;
            logger.warn(`Request failed (attempt ${i + 1}/${retries})`, {
                error: error.message,
                url: url
            });
            
            if (i < retries - 1) {
                await new Promise(resolve => setTimeout(resolve, CONFIG.RETRY_DELAY));
            }
        }
    }
    
    throw lastError;
}

/**
 * 标准化响应格式
 */
function createResponse(success, data = null, message = null, error = null) {
    const response = { success };
    if (data !== null) response.data = data;
    if (message !== null) response.message = message;
    if (error !== null) response.error = error;
    return response;
}

// ==================== 健康检查 ====================
app.get('/', (req, res) => {
    res.json(createResponse(true, {
        service: 'Zuma Cron Bridge',
        version: '2.0.0',
        qt_server: CONFIG.QT_SERVER,
        timestamp: new Date().toISOString()
    }, 'Service is running'));
});

// ==================== 定时任务技能 API ====================

/**
 * 启动定时任务
 * POST /skill/start_cron
 */
app.post('/skill/start_cron', async (req, res) => {
    try {
        const { cron_id, name, pattern, relatedappid } = req.body;
        
        // 参数验证
        if (!cron_id || !name || !pattern) {
            return res.status(400).json(createResponse(
                false, 
                null, 
                null, 
                'Missing required fields: cron_id, name, pattern'
            ));
        }
        
        logger.info('Starting cron task', { cron_id, name, pattern });
        
        // 调用 Qt HTTP Server
        const result = await callQtServer('/cron/start', 'POST', {
            cron_id,
            name,
            pattern,
            relatedappid: relatedappid || ''
        });
        
        if (result.success && result.data.success) {
            logger.info('Cron task started successfully', { cron_id });
            res.json(createResponse(true, result.data.data, 'Task started successfully'));
        } else {
            logger.warn('Failed to start cron task', { 
                cron_id, 
                reason: result.data?.data?.message || 'Unknown error' 
            });
            res.status(500).json(createResponse(
                false, 
                result.data?.data, 
                null,
                result.data?.data?.message || 'Failed to start task'
            ));
        }
    } catch (error) {
        logger.error('Error starting cron task', { error: error.message, stack: error.stack });
        res.status(500).json(createResponse(false, null, null, error.message));
    }
});

/**
 * 停止定时任务
 * POST /skill/stop_cron
 */
app.post('/skill/stop_cron', async (req, res) => {
    try {
        const { cron_id, name, pattern } = req.body;
        
        if (!cron_id) {
            return res.status(400).json(createResponse(
                false, 
                null, 
                null, 
                'Missing required field: cron_id'
            ));
        }
        
        logger.info('Stopping cron task', { cron_id });
        
        const result = await callQtServer('/cron/stop', 'POST', {
            cron_id,
            name: name || '',
            pattern: pattern || ''
        });
        
        if (result.success) {
            logger.info('Cron task stopped successfully', { cron_id });
            res.json(createResponse(true, result.data?.data, 'Task stopped successfully'));
        } else {
            logger.warn('Failed to stop cron task', { cron_id });
            res.status(500).json(createResponse(
                false, 
                result.data?.data, 
                null,
                result.data?.data?.message || 'Failed to stop task'
            ));
        }
    } catch (error) {
        logger.error('Error stopping cron task', { error: error.message });
        res.status(500).json(createResponse(false, null, null, error.message));
    }
});

/**
 * 获取任务状态
 * POST /skill/get_cron_status
 */
app.post('/skill/get_cron_status', async (req, res) => {
    try {
        logger.info('Getting cron status');
        
        const result = await callQtServer('/cron/status', 'GET');
        
        if (result.success) {
            res.json(createResponse(true, result.data?.data, 'Status retrieved successfully'));
        } else {
            res.status(500).json(createResponse(
                false, 
                null, 
                null, 
                'Failed to get status'
            ));
        }
    } catch (error) {
        logger.error('Error getting cron status', { error: error.message });
        res.status(500).json(createResponse(false, null, null, error.message));
    }
});

/**
 * 获取任务列表
 * POST /skill/list_crons
 */
app.post('/skill/list_crons', async (req, res) => {
    try {
        logger.info('Listing cron tasks');
        
        const result = await callQtServer('/cron/list', 'GET');
        
        if (result.success) {
            res.json(createResponse(true, result.data?.data, 'Task list retrieved successfully'));
        } else {
            res.status(500).json(createResponse(
                false, 
                null, 
                null, 
                'Failed to get task list'
            ));
        }
    } catch (error) {
        logger.error('Error listing cron tasks', { error: error.message });
        res.status(500).json(createResponse(false, null, null, error.message));
    }
});

/**
 * 预览任务执行时间
 * POST /skill/preview_cron
 */
app.post('/skill/preview_cron', async (req, res) => {
    try {
        const { cron_id, pattern } = req.body;
        
        if (!cron_id || !pattern) {
            return res.status(400).json(createResponse(
                false, 
                null, 
                null, 
                'Missing required fields: cron_id, pattern'
            ));
        }
        
        logger.info('Previewing cron schedule', { cron_id, pattern });
        
        const encodedPattern = encodeURIComponent(pattern);
        const result = await callQtServer(`/cron/preview?id=${cron_id}&pattern=${encodedPattern}`, 'GET');
        
        if (result.success) {
            res.json(createResponse(true, result.data?.data, 'Schedule preview retrieved successfully'));
        } else {
            res.status(500).json(createResponse(
                false, 
                null, 
                null, 
                'Failed to get schedule preview'
            ));
        }
    } catch (error) {
        logger.error('Error previewing cron schedule', { error: error.message });
        res.status(500).json(createResponse(false, null, null, error.message));
    }
});

// ==================== 批量操作 API ====================

/**
 * 批量启动任务
 * POST /skill/batch_start
 */
app.post('/skill/batch_start', async (req, res) => {
    try {
        const { tasks } = req.body;
        
        if (!Array.isArray(tasks) || tasks.length === 0) {
            return res.status(400).json(createResponse(
                false, 
                null, 
                null, 
                'Missing or invalid tasks array'
            ));
        }
        
        logger.info('Batch starting cron tasks', { count: tasks.length });
        
        const results = [];
        for (const task of tasks) {
            try {
                const result = await callQtServer('/cron/start', 'POST', {
                    cron_id: task.cron_id,
                    name: task.name,
                    pattern: task.pattern,
                    relatedappid: task.relatedappid || ''
                });
                results.push({
                    cron_id: task.cron_id,
                    success: result.success && result.data.success,
                    data: result.data?.data
                });
            } catch (error) {
                results.push({
                    cron_id: task.cron_id,
                    success: false,
                    error: error.message
                });
            }
        }
        
        const successCount = results.filter(r => r.success).length;
        res.json(createResponse(
            true, 
            { results, summary: { total: tasks.length, success: successCount, failed: tasks.length - successCount } },
            `Batch operation completed: ${successCount}/${tasks.length} tasks started`
        ));
    } catch (error) {
        logger.error('Error in batch start', { error: error.message });
        res.status(500).json(createResponse(false, null, null, error.message));
    }
});

/**
 * 批量停止任务
 * POST /skill/batch_stop
 */
app.post('/skill/batch_stop', async (req, res) => {
    try {
        const { cron_ids } = req.body;
        
        if (!Array.isArray(cron_ids) || cron_ids.length === 0) {
            return res.status(400).json(createResponse(
                false, 
                null, 
                null, 
                'Missing or invalid cron_ids array'
            ));
        }
        
        logger.info('Batch stopping cron tasks', { count: cron_ids.length });
        
        const results = [];
        for (const cron_id of cron_ids) {
            try {
                const result = await callQtServer('/cron/stop', 'POST', {
                    cron_id,
                    name: '',
                    pattern: ''
                });
                results.push({
                    cron_id,
                    success: result.success
                });
            } catch (error) {
                results.push({
                    cron_id,
                    success: false,
                    error: error.message
                });
            }
        }
        
        const successCount = results.filter(r => r.success).length;
        res.json(createResponse(
            true, 
            { results, summary: { total: cron_ids.length, success: successCount, failed: cron_ids.length - successCount } },
            `Batch operation completed: ${successCount}/${cron_ids.length} tasks stopped`
        ));
    } catch (error) {
        logger.error('Error in batch stop', { error: error.message });
        res.status(500).json(createResponse(false, null, null, error.message));
    }
});

// ==================== 错误处理 ====================

// 404 处理
app.use((req, res) => {
    logger.warn(`404 Not Found: ${req.method} ${req.path}`);
    res.status(404).json(createResponse(false, null, null, 'API endpoint not found'));
});

// 全局错误处理
app.use((err, req, res, next) => {
    logger.error('Unhandled error', { error: err.message, stack: err.stack });
    res.status(500).json(createResponse(false, null, null, 'Internal server error'));
});

// ==================== 启动服务 ====================
app.listen(CONFIG.PORT, () => {
    logger.info('========================================');
    logger.info('Zuma Cron Bridge Service Started');
    logger.info('========================================');
    logger.info(`Port: ${CONFIG.PORT}`);
    logger.info(`Qt Server: ${CONFIG.QT_SERVER}`);
    logger.info(`Log Level: ${CONFIG.LOG_LEVEL}`);
    logger.info(`Retry Enabled: ${CONFIG.ENABLE_RETRY}`);
    logger.info('========================================');
});

// 优雅退出
process.on('SIGTERM', () => {
    logger.info('SIGTERM received, shutting down gracefully');
    process.exit(0);
});

process.on('SIGINT', () => {
    logger.info('SIGINT received, shutting down gracefully');
    process.exit(0);
});
