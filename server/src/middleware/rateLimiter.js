const rateLimit = require('express-rate-limit');

/**
 * 通用接口限流：防止暴力破解与刷接口
 * 窗口 15 分钟，单 IP 最多 200 次请求
 */
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    code: 42901,
    message: '请求过于频繁，请稍后再试',
    timestamp: Date.now(),
  },
  keyGenerator: (req) => req.ip || req.headers['x-forwarded-for'] || 'unknown',
});

/**
 * 认证接口限流：登录 / 注册 / 刷新
 * 窗口 10 分钟，单 IP 最多 20 次
 */
const authLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    code: 42901,
    message: '尝试次数过多，请稍后再试',
    timestamp: Date.now(),
  },
});

module.exports = { apiLimiter, authLimiter };
