const express = require('express');
const router = express.Router();
const LearningProgressService = require('../services/LearningProgressService');
const { success, paginated } = require('../utils/response');
const { authenticate } = require('../middleware/auth');
const pagination = require('../middleware/pagination');

// 我的学习进度列表
router.get('/', authenticate, pagination, async (req, res, next) => {
  try {
    const { page, pageSize, offset } = req.pagination;
    const { status } = req.query;
    const result = await LearningProgressService.getMyList(req.user.user_id, {
      page, pageSize, offset, status,
    });
    paginated(res, result.list, result.total, page, pageSize);
  } catch (error) {
    next(error);
  }
});

// 学习统计
router.get('/stats', authenticate, async (req, res, next) => {
  try {
    const stats = await LearningProgressService.getStats(req.user.user_id);
    success(res, stats);
  } catch (error) {
    next(error);
  }
});

// 开始学习某资料
router.post('/materials/:materialId/start', authenticate, async (req, res, next) => {
  try {
    const progress = await LearningProgressService.start(req.user.user_id, req.params.materialId);
    success(res, progress, '开始学习');
  } catch (error) {
    next(error);
  }
});

// 更新学习进度
router.put('/materials/:materialId', authenticate, async (req, res, next) => {
  try {
    const progress = await LearningProgressService.update(
      req.user.user_id,
      req.params.materialId,
      req.body
    );
    success(res, progress, '进度已更新');
  } catch (error) {
    next(error);
  }
});

// 标记完成
router.post('/materials/:materialId/complete', authenticate, async (req, res, next) => {
  try {
    const progress = await LearningProgressService.complete(req.user.user_id, req.params.materialId);
    success(res, progress, '已完成');
  } catch (error) {
    next(error);
  }
});

// 查询某资料学习进度
router.get('/materials/:materialId', authenticate, async (req, res, next) => {
  try {
    const progress = await LearningProgressService.getDetail(req.user.user_id, req.params.materialId);
    success(res, progress);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
