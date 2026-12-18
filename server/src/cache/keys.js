/**
 * Redis 缓存 Key 统一管理
 * 命名规范：模块:业务:标识，避免 Key 冲突，便于批量清理
 */
const KEYS = {
  // 认证 / 黑名单
  authBlacklist: (jti) => `auth:blacklist:${jti}`,
  refreshToken: (userId) => `auth:refresh:${userId}`,

  // 资料缓存
  materialDetail: (materialId) => `material:detail:${materialId}`,
  materialFeatured: () => 'material:featured:list',
  materialList: (query) => `material:list:${JSON.stringify(query)}`,

  // 分类 / 标签缓存
  categoryTree: () => 'category:tree',
  hotTags: () => 'tag:hot:list',

  // 限流
  rateLimit: (ip) => `ratelimit:${ip}`,
};

/** 缓存过期时间（秒） */
const TTL = {
  SHORT: 60,
  MEDIUM: 5 * 60,
  LONG: 30 * 60,
  DAY: 24 * 60 * 60,
};

module.exports = { KEYS, TTL };
