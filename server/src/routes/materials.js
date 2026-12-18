const express = require('express');
const router = express.Router();
const MaterialService = require('../services/MaterialService');
const { success, paginated } = require('../utils/response');
const { authenticate } = require('../middleware/auth');
const pagination = require('../middleware/pagination');
const { validate } = require('../middleware/validate');
const { materialSchema } = require('../validators/material.validator');

// 获取精选资料（需在 /:id 之前注册）
router.get('/featured', async (req, res, next) => {
  try {
    const materials = await MaterialService.getFeatured();
    success(res, materials);
  } catch (error) {
    next(error);
  }
});

// 获取资料列表
router.get('/', pagination, async (req, res, next) => {
  try {
    const { page, pageSize, offset } = req.pagination;
    const { keyword, categoryId, type, difficulty, sortBy, sortOrder, tagId } = req.query;
    const result = await MaterialService.getList({
      page, pageSize, offset, keyword, categoryId, type, difficulty, sortBy, sortOrder, tagId,
    });
    paginated(res, result.list, result.total, page, pageSize);
  } catch (error) {
    next(error);
  }
});

// 全文搜索资料
router.get('/search', pagination, async (req, res, next) => {
  try {
    const { page, pageSize, offset } = req.pagination;
    const { keyword } = req.query;
    const result = await MaterialService.getList({ page, pageSize, offset, keyword });
    paginated(res, result.list, result.total, page, pageSize);
  } catch (error) {
    next(error);
  }
});

// 获取资料详情
router.get('/:id', async (req, res, next) => {
  try {
    const material = await MaterialService.getDetail(req.params.id);
    success(res, material);
  } catch (error) {
    next(error);
  }
});

// 上传资料
router.post('/', authenticate, validate(materialSchema), async (req, res, next) => {
  try {
    const material = await MaterialService.create(req.body, req.user.user_id);
    success(res, material, '上传成功');
  } catch (error) {
    next(error);
  }
});

// 更新资料
router.put('/:id', authenticate, validate(materialSchema), async (req, res, next) => {
  try {
    const material = await MaterialService.update(req.params.id, req.body, req.user.user_id);
    success(res, material, '更新成功');
  } catch (error) {
    next(error);
  }
});

// 删除资料
router.delete('/:id', authenticate, async (req, res, next) => {
  try {
    await MaterialService.delete(req.params.id, req.user.user_id);
    success(res, null, '删除成功');
  } catch (error) {
    next(error);
  }
});

// 点赞 / 取消点赞资料
router.post('/:id/like', authenticate, async (req, res, next) => {
  try {
    const result = await MaterialService.like(req.params.id, req.user.user_id);
    success(res, result);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
