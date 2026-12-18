const Joi = require('joi');

/** 更新个人资料校验 */
const profileSchema = Joi.object({
  nickname: Joi.string().min(2).max(50).optional(),
  avatar_url: Joi.string().uri({ allowRelative: true }).allow('', null).max(255),
  bio: Joi.string().allow('', null).max(500),
  email: Joi.string().email().optional(),
});

/** 创建 / 更新收藏夹校验 */
const collectionSchema = Joi.object({
  collection_name: Joi.string().min(1).max(100).required().messages({
    'string.empty': '收藏夹名称不能为空',
  }),
  description: Joi.string().allow('', null).max(500),
  cover_url: Joi.string().allow('', null).max(500),
  is_public: Joi.number().integer().valid(0, 1).default(0),
});

/** 笔记校验 */
const noteSchema = Joi.object({
  material_id: Joi.number().integer().min(1).required(),
  title: Joi.string().min(1).max(200).required(),
  content: Joi.string().min(1).max(20000).required(),
  is_public: Joi.number().integer().valid(0, 1).default(0),
});

module.exports = { profileSchema, collectionSchema, noteSchema };
