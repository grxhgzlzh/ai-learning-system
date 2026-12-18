const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const config = require('./config');
const routes = require('./routes');
const { errorHandler, notFound } = require('./middleware/errorHandler');
const { apiLimiter } = require('./middleware/rateLimiter');
const logger = require('./utils/logger');

const app = express();

// 安全与基础中间件
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors({ origin: config.cors.origin, credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 访问日志
if (config.env === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined', { stream: { write: (msg) => logger.info(msg.trim()) } }));
}

// 静态资源：上传目录
app.use('/uploads', express.static(path.join(__dirname, '..', config.upload.dir)));

// 全局接口限流
app.use('/api', apiLimiter);

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ code: 0, message: 'ok', data: { status: 'running', env: config.env }, timestamp: Date.now() });
});

// 业务路由
app.use('/api/v1', routes);

// 404 与错误处理
app.use(notFound);
app.use(errorHandler);

module.exports = app;
