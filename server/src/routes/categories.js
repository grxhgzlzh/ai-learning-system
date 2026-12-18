const express = require('express');
const router = express.Router();
const CategoryService = require('../services/CategoryService');
const { success, paginated } = require('../utils/response');
const { authenticate, requireRole } = require('../middleware/auth');
const pagination = require('../middleware/pagination');

// 获取分类树
router.get('/tree', async (req, res, next) => {
  try {
    const tree = await CategoryService.getTree();
    success(res, tree);
  } catch (error) {
    next(error);
  }
});

// 获取分类列表
router.get('/', pagination, async (req, res, next) => {
  try {
    const { page, pageSize, offset } = req.pagination;
    const { parentId } = req.query;
    const result = await CategoryService.getList({ page, pageSize, offset, parentId });
    paginated(res, result.list, result.total, page, pageSize);
  } catch (error) {
    next(error);
  }
});

// 获取分类详情
router.get('/:id', async (req, res, next) => {
  try {
    const category = await CategoryService.getDetail(req.params.id);
    success(res, category);
  } catch (error) {
    next(error);
  }
});

// 创建分类（管理员）
router.post('/', authenticate, requireRole('admin'), async (req, res, next) => {
  try {
    const category = await CategoryService.create(req.body);
    success(res, category, '创建成功');
  } catch (error) {
    next(error);
  }
});

// 更新分类（管理员）
router.put('/:id', authenticate, requireRole('admin'), async (req, res, next) => {
  try {
    const category = await CategoryService.update(req.params.id, req.body);
    success(res, category, '更新成功');
  } catch (error) {
    next(error);
  }
});

// 删除分类（管理员）
router.delete('/:id', authenticate, requireRole('admin'), async (req, res, next) => {
  try {
    await CategoryService.delete(req.params.id);
    success(res, null, '删除成功');
  } catch (error) {
    next(error);
  }
});

module.exports = router;
