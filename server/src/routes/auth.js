const express = require('express');
const router = express.Router();
const AuthService = require('../services/AuthService');
const { success } = require('../utils/response');
const { validate } = require('../middleware/validate');
const { authLimiter } = require('../middleware/rateLimiter');
const { authenticate } = require('../middleware/auth');
const { blacklistToken } = require('../utils/token');
const {
  loginSchema,
  registerSchema,
  refreshSchema,
} = require('../validators/auth.validator');

// 登录（限流）
router.post('/login', authLimiter, validate(loginSchema), async (req, res, next) => {
  try {
    const result = await AuthService.login(req.body);
    success(res, result, '登录成功');
  } catch (error) {
    next(error);
  }
});

// 注册（限流）
router.post('/register', authLimiter, validate(registerSchema), async (req, res, next) => {
  try {
    const result = await AuthService.register(req.body);
    success(res, result, '注册成功');
  } catch (error) {
    next(error);
  }
});

// 刷新Token
router.post('/refresh', validate(refreshSchema), async (req, res, next) => {
  try {
    const result = await AuthService.refreshToken(req.body.refreshToken);
    success(res, result, '刷新成功');
  } catch (error) {
    next(error);
  }
});

// 登出：将当前访问 Token 加入黑名单
router.post('/logout', authenticate, async (req, res, next) => {
  try {
    const jti = req.tokenPayload && req.tokenPayload.jti;
    if (jti) await blacklistToken(jti);
    success(res, null, '已退出登录');
  } catch (error) {
    next(error);
  }
});

module.exports = router;
