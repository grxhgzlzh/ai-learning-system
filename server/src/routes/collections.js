const express = require('express');
const router = express.Router();
const CollectionService = require('../services/CollectionService');
const { success, paginated } = require('../utils/response');
const { authenticate } = require('../middleware/auth');
const pagination = require('../middleware/pagination');
const { validate } = require('../middleware/validate');
const { collectionSchema } = require('../validators/user.validator');

// 获取我的收藏夹列表
router.get('/mine', authenticate, pagination, async (req, res, next) => {
  try {
    const { page, pageSize, offset } = req.pagination;
    const result = await CollectionService.getMyList(req.user.user_id, { page, pageSize, offset });
    paginated(res, result.list, result.total, page, pageSize);
  } catch (error) {
    next(error);
  }
});

// 获取收藏夹详情
router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const collection = await CollectionService.getDetail(req.params.id, req.user.user_id);
    success(res, collection);
  } catch (error) {
    next(error);
  }
});

// 创建收藏夹
router.post('/', authenticate, validate(collectionSchema), async (req, res, next) => {
  try {
    const collection = await CollectionService.create(req.user.user_id, req.body);
    success(res, collection, '创建成功');
  } catch (error) {
    next(error);
  }
});

// 更新收藏夹
router.put('/:id', authenticate, validate(collectionSchema), async (req, res, next) => {
  try {
    const collection = await CollectionService.update(req.params.id, req.user.user_id, req.body);
    success(res, collection, '更新成功');
  } catch (error) {
    next(error);
  }
});

// 删除收藏夹
router.delete('/:id', authenticate, async (req, res, next) => {
  try {
    await CollectionService.delete(req.params.id, req.user.user_id);
    success(res, null, '删除成功');
  } catch (error) {
    next(error);
  }
});

// 添加资料到收藏夹
router.post('/:id/materials', authenticate, async (req, res, next) => {
  try {
    await CollectionService.addMaterial(req.params.id, req.user.user_id, req.body.material_id);
    success(res, null, '添加成功');
  } catch (error) {
    next(error);
  }
});

// 从收藏夹移除资料
router.delete('/:id/materials/:materialId', authenticate, async (req, res, next) => {
  try {
    await CollectionService.removeMaterial(req.params.id, req.user.user_id, req.params.materialId);
    success(res, null, '移除成功');
  } catch (error) {
    next(error);
  }
});

module.exports = router;
