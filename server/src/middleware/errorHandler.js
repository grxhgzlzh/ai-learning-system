const logger = require('../utils/logger');
const { ValidationError, AppError } = require('../utils/errors');

function errorHandler(err, req, res, next) {
  logger.error(`[${req.method}] ${req.path} - ${err.message}`);
  if (err.stack) {
    logger.debug(err.stack);
  }

  if (err instanceof ValidationError) {
    return res.status(400).json({
      code: err.code,
      message: err.message,
      errors: err.errors,
      timestamp: Date.now(),
    });
  }

  if (err instanceof AppError) {
    const httpStatus = getHttpStatus(err.code);
    return res.status(httpStatus).json({
      code: err.code,
      message: err.message,
      timestamp: Date.now(),
    });
  }

  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({
      code: 40901,
      message: '资源已存在',
      timestamp: Date.now(),
    });
  }

  if (err.name === 'SequelizeValidationError') {
    const errors = err.errors.map(e => ({ field: e.path, message: e.message }));
    return res.status(400).json({
      code: 40001,
      message: '参数校验失败',
      errors,
      timestamp: Date.now(),
    });
  }

  res.status(500).json({
    code: 50001,
    message: '服务器内部错误',
    timestamp: Date.now(),
  });
}

function notFound(req, res) {
  res.status(404).json({
    code: 40401,
    message: `接口不存在: ${req.method} ${req.path}`,
    timestamp: Date.now(),
  });
}

function getHttpStatus(code) {
  const map = {
    40001: 400,
    40101: 401,
    40102: 401,
    40301: 403,
    40401: 404,
    40901: 409,
    42901: 429,
    50001: 500,
  };
  return map[code] || 500;
}

module.exports = { errorHandler, notFound };
