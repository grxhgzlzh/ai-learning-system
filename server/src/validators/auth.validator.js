const Joi = require('joi');

/** 用户注册参数校验 */
const registerSchema = Joi.object({
  username: Joi.string().alphanum().min(3).max(50).required().messages({
    'string.empty': '用户名不能为空',
    'string.min': '用户名至少 3 个字符',
    'string.alphanum': '用户名只能包含字母和数字',
  }),
  email: Joi.string().email().required().messages({
    'string.email': '邮箱格式不正确',
    'string.empty': '邮箱不能为空',
  }),
  password: Joi.string().min(6).max(50).required().messages({
    'string.empty': '密码不能为空',
    'string.min': '密码至少 6 位',
  }),
  nickname: Joi.string().min(2).max(50).optional(),
});

/** 用户登录参数校验 */
const loginSchema = Joi.object({
  username: Joi.string().min(3).max(50).required().messages({
    'string.empty': '用户名不能为空',
  }),
  password: Joi.string().min(6).max(50).required().messages({
    'string.empty': '密码不能为空',
  }),
});

/** 刷新 Token 校验 */
const refreshSchema = Joi.object({
  refreshToken: Joi.string().required().messages({
    'string.empty': 'refreshToken 不能为空',
  }),
});

/** 修改密码校验 */
const changePasswordSchema = Joi.object({
  old_password: Joi.string().min(6).max(50).required(),
  new_password: Joi.string().min(6).max(50).required(),
});

module.exports = {
  registerSchema,
  loginSchema,
  refreshSchema,
  changePasswordSchema,
};
