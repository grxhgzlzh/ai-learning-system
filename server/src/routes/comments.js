const express = require('express');
const router = express.Router();
const CommentService = require('../services/CommentService');
const { success, paginated } = require('../utils/response');
const { authenticate } = require('../middleware/auth');
const pagination = require('../middleware/pagination');
const { validate } = require('../middleware/validate');
const { commentSchema } = require('../validators/material.validator');

// 获取资料的评论列表
router.get('/material/:materialId', pagination, async (req, res, next) => {
  try {
    const { page, pageSize, offset } = req.pagination;
    const result = await CommentService.getList({
      page, pageSize, offset,
      materialId: req.params.materialId,
    });
    paginated(res, result.list, result.total, page, pageSize);
  } catch (error) {
    next(error);
  }
});

// 发表评论
router.post('/material/:materialId', authenticate, validate(commentSchema), async (req, res, next) => {
  try {
    const comment = await CommentService.create(
      req.params.materialId,
      req.user.user_id,
      req.body
    );
    success(res, comment, '评论成功');
  } catch (error) {
    next(error);
  }
});

// 删除评论
router.delete('/:id', authenticate, async (req, res, next) => {
  try {
    await CommentService.delete(req.params.id, req.user.user_id);
    success(res, null, '删除成功');
  } catch (error) {
    next(error);
  }
});

// 点赞评论
router.post('/:id/like', authenticate, async (req, res, next) => {
  try {
    const result = await CommentService.like(req.params.id);
    success(res, result);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
