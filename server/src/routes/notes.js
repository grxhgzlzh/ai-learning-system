const express = require('express');
const router = express.Router();
const NoteService = require('../services/NoteService');
const { success, paginated } = require('../utils/response');
const { authenticate } = require('../middleware/auth');
const pagination = require('../middleware/pagination');
const { validate } = require('../middleware/validate');
const { noteSchema } = require('../validators/user.validator');

// 获取我的笔记列表
router.get('/mine', authenticate, pagination, async (req, res, next) => {
  try {
    const { page, pageSize, offset } = req.pagination;
    const { materialId, isPublic } = req.query;
    const result = await NoteService.getMyList(req.user.user_id, {
      page, pageSize, offset, materialId, isPublic,
    });
    paginated(res, result.list, result.total, page, pageSize);
  } catch (error) {
    next(error);
  }
});

// 获取笔记详情
router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const note = await NoteService.getDetail(req.params.id, req.user.user_id);
    success(res, note);
  } catch (error) {
    next(error);
  }
});

// 创建笔记
router.post('/', authenticate, validate(noteSchema), async (req, res, next) => {
  try {
    const note = await NoteService.create(req.user.user_id, req.body);
    success(res, note, '创建成功');
  } catch (error) {
    next(error);
  }
});

// 更新笔记
router.put('/:id', authenticate, validate(noteSchema), async (req, res, next) => {
  try {
    const note = await NoteService.update(req.params.id, req.user.user_id, req.body);
    success(res, note, '更新成功');
  } catch (error) {
    next(error);
  }
});

// 删除笔记
router.delete('/:id', authenticate, async (req, res, next) => {
  try {
    await NoteService.delete(req.params.id, req.user.user_id);
    success(res, null, '删除成功');
  } catch (error) {
    next(error);
  }
});

module.exports = router;
