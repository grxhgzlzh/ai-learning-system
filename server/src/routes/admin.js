const express = require('express');
const router = express.Router();
const { authenticate, requireRole } = require('../middleware/auth');
const { User, Material, Category, Comment, Note, Collection } = require('../models');
const { success } = require('../utils/response');
const pagination = require('../middleware/pagination');

// 所有后台接口：登录 + 管理员
router.use(authenticate, requireRole('admin'));

// 仪表盘统计
router.get('/dashboard', async (req, res, next) => {
  try {
    const [userCount, materialCount, categoryCount, commentCount] = await Promise.all([
      User.count(),
      Material.count(),
      Category.count(),
      Comment.count(),
    ]);

    const recentMaterials = await Material.findAll({
      limit: 5,
      order: [['create_time', 'DESC']],
      include: [{ model: User, as: 'uploader', attributes: ['nickname'] }],
    });

    success(res, {
      stats: {
        total_users: userCount,
        total_materials: materialCount,
        total_categories: categoryCount,
        total_comments: commentCount,
      },
      recent_materials: recentMaterials,
    });
  } catch (error) {
    next(error);
  }
});

// 用户管理
router.get('/users', pagination, async (req, res, next) => {
  try {
    const { page, pageSize, offset } = req.pagination;
    const { status, role } = req.query;
    const where = {};
    if (status) where.status = status;
    if (role) where.user_role = role;

    const { count, rows } = await User.findAndCountAll({
      where,
      offset,
      limit: pageSize,
      attributes: { exclude: ['password_hash'] },
      order: [['create_time', 'DESC']],
    });

    res.json({
      code: 0,
      message: 'success',
      data: { list: rows, total: count, page, pageSize },
      timestamp: Date.now(),
    });
  } catch (error) {
    next(error);
  }
});

// 更新用户状态（封禁/解禁）
router.put('/users/:id/status', async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ code: 40401, message: '用户不存在' });
    await user.update({ status: req.body.status });
    success(res, null, '更新成功');
  } catch (error) {
    next(error);
  }
});

// 资料管理
router.get('/materials', pagination, async (req, res, next) => {
  try {
    const { page, pageSize, offset } = req.pagination;
    const { status, keyword } = req.query;
    const where = {};
    if (status) where.status = status;
    if (keyword) where.title = { [require('sequelize').Op.like]: `%${keyword}%` };

    const { count, rows } = await Material.findAndCountAll({
      where,
      offset,
      limit: pageSize,
      include: [
        { model: User, as: 'uploader', attributes: ['nickname'] },
        { model: Category, as: 'category', attributes: ['category_name'] },
      ],
      order: [['create_time', 'DESC']],
    });

    res.json({
      code: 0,
      message: 'success',
      data: { list: rows, total: count, page, pageSize },
      timestamp: Date.now(),
    });
  } catch (error) {
    next(error);
  }
});

// 设置/取消精选
router.put('/materials/:id/featured', async (req, res, next) => {
  try {
    const material = await Material.findByPk(req.params.id);
    if (!material) return res.status(404).json({ code: 40401, message: '资料不存在' });
    await material.update({ is_featured: req.body.is_featured });
    success(res, null, '更新成功');
  } catch (error) {
    next(error);
  }
});

// 删除资料
router.delete('/materials/:id', async (req, res, next) => {
  try {
    const material = await Material.findByPk(req.params.id);
    if (!material) return res.status(404).json({ code: 40401, message: '资料不存在' });
    await material.update({ status: 0 });
    success(res, null, '删除成功');
  } catch (error) {
    next(error);
  }
});

// 评论管理
router.get('/comments', pagination, async (req, res, next) => {
  try {
    const { page, pageSize, offset } = req.pagination;
    const { count, rows } = await Comment.findAndCountAll({
      offset,
      limit: pageSize,
      include: [
        { model: User, as: 'user', attributes: ['nickname'] },
        { model: Material, as: 'material', attributes: ['title'] },
      ],
      order: [['create_time', 'DESC']],
    });

    res.json({
      code: 0,
      message: 'success',
      data: { list: rows, total: count, page, pageSize },
      timestamp: Date.now(),
    });
  } catch (error) {
    next(error);
  }
});

// 删除评论
router.delete('/comments/:id', async (req, res, next) => {
  try {
    const comment = await Comment.findByPk(req.params.id);
    if (!comment) return res.status(404).json({ code: 40401, message: '评论不存在' });
    await comment.update({ status: 0 });
    success(res, null, '删除成功');
  } catch (error) {
    next(error);
  }
});

module.exports = router;
