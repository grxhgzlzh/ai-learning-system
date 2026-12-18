const { verifyAccessToken, isTokenBlacklisted } = require('../utils/token');
const { UnauthorizedError, ForbiddenError } = require('../utils/errors');
const { User } = require('../models');

async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedError('请先登录');
    }

    const token = authHeader.slice(7);
    const decoded = verifyAccessToken(token);

    // Token 已被登出拉黑
    if (decoded.jti && (await isTokenBlacklisted(decoded.jti))) {
      throw new UnauthorizedError('Token已失效，请重新登录');
    }

    const user = await User.findByPk(decoded.userId, {
      attributes: ['user_id', 'username', 'nickname', 'email', 'avatar_url', 'user_role', 'status'],
    });

    if (!user || user.status !== 1) {
      throw new UnauthorizedError('用户不存在或已禁用');
    }

    req.user = user.toJSON();
    req.tokenPayload = decoded;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      next(new UnauthorizedError('Token无效或已过期'));
    } else {
      next(error);
    }
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new UnauthorizedError('请先登录'));
    }
    if (!roles.includes(req.user.user_role)) {
      return next(new ForbiddenError('权限不足'));
    }
    next();
  };
}

module.exports = { authenticate, requireRole };
