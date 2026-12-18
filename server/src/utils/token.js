const jwt = require('jsonwebtoken');
const config = require('../config');
const crypto = require('crypto');
const { KEYS, TTL } = require('../cache/keys');
const { getRedis } = require('../cache/redis');

/**
 * 将访问 Token 的 jti 加入黑名单（登出 / 注销场景）
 * 黑名单过期时间与访问 Token 有效期一致，避免无限占用内存
 */
async function blacklistToken(jti, expiresIn = config.jwt.accessExpiresIn) {
  try {
    const client = getRedis();
    const ttl = TTL[expiresIn.toUpperCase()] || parseExpiresIn(expiresIn);
    await client.set(KEYS.authBlacklist(jti), '1', 'EX', ttl);
  } catch (error) {
    // Redis 不可用时不阻断登出流程
  }
}

/** 判断 Token 是否已被拉黑 */
async function isTokenBlacklisted(jti) {
  try {
    const client = getRedis();
    return (await client.get(KEYS.authBlacklist(jti))) !== null;
  } catch (error) {
    return false;
  }
}

function generateAccessToken(userId, role) {
  const jti = crypto.randomUUID();
  const token = jwt.sign(
    { userId, role, jti, type: 'access' },
    config.jwt.accessSecret,
    { expiresIn: config.jwt.accessExpiresIn }
  );
  return { token, jti };
}

function generateRefreshToken(userId, role) {
  const jti = crypto.randomUUID();
  const token = jwt.sign(
    { userId, role, jti, type: 'refresh' },
    config.jwt.refreshSecret,
    { expiresIn: config.jwt.refreshExpiresIn }
  );
  return { token, jti };
}

function generateTokens(userId, role) {
  const access = generateAccessToken(userId, role);
  const refresh = generateRefreshToken(userId, role);
  return {
    accessToken: access.token,
    refreshToken: refresh.token,
    expiresIn: parseExpiresIn(config.jwt.accessExpiresIn),
  };
}

function verifyAccessToken(token) {
  return jwt.verify(token, config.jwt.accessSecret);
}

function verifyRefreshToken(token) {
  return jwt.verify(token, config.jwt.refreshSecret);
}

function parseExpiresIn(expiresIn) {
  if (typeof expiresIn === 'number') return expiresIn;
  const match = expiresIn.match(/^(\d+)([hmd])$/);
  if (!match) return 7200;
  const num = parseInt(match[1]);
  const unit = match[2];
  if (unit === 'h') return num * 3600;
  if (unit === 'm') return num * 60;
  return num;
}

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  generateTokens,
  verifyAccessToken,
  verifyRefreshToken,
  blacklistToken,
  isTokenBlacklisted,
};
