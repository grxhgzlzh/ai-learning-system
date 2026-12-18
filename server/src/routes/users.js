const express = require('express');
const router = express.Router();
const UserService = require('../services/UserService');
const { success } = require('../utils/response');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { profileSchema } = require('../validators/user.validator');
const { changePasswordSchema } = require('../validators/auth.validator');

// 获取当前用户信息
router.get('/profile', authenticate, async (req, res, next) => {
  try {
    const user = await UserService.getProfile(req.user.user_id);
    success(res, user);
  } catch (error) {
    next(error);
  }
});

// 更新当前用户信息
router.put('/profile', authenticate, validate(profileSchema), async (req, res, next) => {
  try {
    const user = await UserService.updateProfile(req.user.user_id, req.body);
    success(res, user, '更新成功');
  } catch (error) {
    next(error);
  }
});

// 修改密码
router.put('/password', authenticate, validate(changePasswordSchema), async (req, res, next) => {
  try {
    await UserService.changePassword(
      req.user.user_id,
      req.body.old_password,
      req.body.new_password
    );
    success(res, null, '密码修改成功');
  } catch (error) {
    next(error);
  }
});

// 获取用户学习统计
router.get('/stats', authenticate, async (req, res, next) => {
  try {
    const stats = await UserService.getStats(req.user.user_id);
    success(res, stats);
  } catch (error) {
    next(error);
  }
});

// 获取指定用户公开信息
router.get('/:id', async (req, res, next) => {
  try {
    const user = await UserService.getPublicInfo(req.params.id);
    success(res, user);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
