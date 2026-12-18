const Redis = require('ioredis');
const config = require('../config');
const logger = require('../utils/logger');

let redisClient = null;

/**
 * 获取 Redis 单例客户端
 * 说明：Redis 为可选依赖，连接失败时不阻塞主服务启动，
 * 业务层需对缓存读写做容错处理（读不到直接回源数据库）。
 */
function getRedis() {
  if (redisClient) return redisClient;

  redisClient = new Redis({
    host: config.redis.host,
    port: config.redis.port,
    password: config.redis.password,
    db: config.redis.db,
    lazyConnect: true,
    retryStrategy: (times) => Math.min(times * 200, 5000),
    maxRetriesPerRequest: 3,
  });

  redisClient.on('connect', () => logger.info('✓ Redis 连接成功'));
  redisClient.on('error', (err) => logger.error(`Redis 异常: ${err.message}`));
  redisClient.on('close', () => logger.warn('Redis 连接已关闭'));

  return redisClient;
}

/** 安全读取缓存，失败返回 null */
async function getCache(key) {
  try {
    const client = getRedis();
    const value = await client.get(key);
    return value ? JSON.parse(value) : null;
  } catch (error) {
    logger.debug(`读取缓存失败 [${key}]: ${error.message}`);
    return null;
  }
}

/** 安全写入缓存，失败不抛异常 */
async function setCache(key, data, ttl = 300) {
  try {
    const client = getRedis();
    await client.set(key, JSON.stringify(data), 'EX', ttl);
    return true;
  } catch (error) {
    logger.debug(`写入缓存失败 [${key}]: ${error.message}`);
    return false;
  }
}

/** 删除一个或多个缓存 Key */
async function delCache(...keys) {
  try {
    const client = getRedis();
    if (keys.length) await client.del(...keys);
    return true;
  } catch (error) {
    logger.debug(`删除缓存失败: ${error.message}`);
    return false;
  }
}

module.exports = { getRedis, getCache, setCache, delCache };
