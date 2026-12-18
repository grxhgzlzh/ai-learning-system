const Joi = require('joi');

const MATERIAL_TYPES = ['course', 'book', 'paper', 'video', 'article', 'tutorial', 'dataset', 'tool'];
const DIFFICULTIES = ['beginner', 'intermediate', 'advanced'];

/** 创建 / 更新资料校验 */
const materialSchema = Joi.object({
  title: Joi.string().min(2).max(200).required().messages({
    'string.empty': '资料标题不能为空',
  }),
  description: Joi.string().allow('', null).max(5000),
  material_type: Joi.string().valid(...MATERIAL_TYPES).required().messages({
    'any.only': '资料类型不合法',
  }),
  author: Joi.string().allow('', null).max(100),
  publisher: Joi.string().allow('', null).max(100),
  source_url: Joi.string().uri({ allowRelative: true }).allow('', null).max(500),
  file_url: Joi.string().allow('', null).max(500),
  cover_image_url: Joi.string().allow('', null).max(500),
  difficulty: Joi.string().valid(...DIFFICULTIES).default('beginner'),
  duration_minutes: Joi.number().integer().min(0).allow(null),
  publish_date: Joi.date().allow(null),
  language: Joi.string().max(20).default('中文'),
  category_id: Joi.number().integer().min(1).required().messages({
    'number.base': '请选择所属分类',
  }),
  tags: Joi.array().items(Joi.string().max(50)).default([]),
});

/** 评论 / 评分校验 */
const commentSchema = Joi.object({
  content: Joi.string().min(1).max(2000).required().messages({
    'string.empty': '评论内容不能为空',
  }),
  rating: Joi.number().integer().min(1).max(5).allow(null),
  parent_comment_id: Joi.number().integer().min(1).allow(null),
});

module.exports = { materialSchema, commentSchema, MATERIAL_TYPES, DIFFICULTIES };
