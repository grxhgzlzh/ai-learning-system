const express = require('express');
const router = express.Router();
const TagService = require('../services/TagService');
const { success, paginated } = require('../utils/response');
const { authenticate } = require('../middleware/auth');
const pagination = require('../middleware/pagination');

// 获取标签列表
router.get('/', pagination, async (req, res, next) => {
  try {
    const { page, pageSize, offset } = req.pagination;
    const { keyword } = req.query;
    const result = await TagService.getList({ page, pageSize, offset, keyword });
    paginated(res, result.list, result.total, page, pageSize);
  } catch (error) {
    next(error);
  }
});

// 获取热门标签
router.get('/hot', async (req, res, next) => {
  try {
    const { limit } = req.query;
    const tags = await TagService.getHot(parseInt(limit) || 20);
    success(res, tags);
  } catch (error) {
    next(error);
  }
});

// 获取标签下的资料
router.get('/:id/materials', pagination, async (req, res, next) => {
  try {
    const { page, pageSize, offset } = req.pagination;
    const result = await TagService.getMaterials(req.params.id, { page, pageSize, offset });
    paginated(res, result.list, result.total, page, pageSize);
  } catch (error) {
    next(error);
  }
});

// 创建标签
router.post('/', authenticate, async (req, res, next) => {
  try {
    const tag = await TagService.create(req.body.tag_name, req.body.tag_color);
    success(res, tag, '创建成功');
  } catch (error) {
    next(error);
  }
});

module.exports = router;
