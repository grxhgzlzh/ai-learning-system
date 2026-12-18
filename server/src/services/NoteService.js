const { Note, User, Material } = require('../models');
const { NotFoundError } = require('../utils/errors');

class NoteService {
  static async getMyList(userId, { page, pageSize, offset, materialId, isPublic }) {
    const where = { user_id: userId };
    if (materialId) where.material_id = materialId;
    if (isPublic !== undefined) where.is_public = isPublic;

    const { count, rows } = await Note.findAndCountAll({
      where,
      include: [
        { model: Material, as: 'material', attributes: ['material_id', 'title', 'cover_image_url'] },
      ],
      offset,
      limit: pageSize,
      order: [['update_time', 'DESC']],
    });

    return { list: rows, total: count };
  }

  static async getPublicList(materialId, { page, pageSize, offset }) {
    const where = { material_id: materialId, is_public: 1 };

    const { count, rows } = await Note.findAndCountAll({
      where,
      include: [
        { model: User, as: 'author', attributes: ['user_id', 'nickname', 'avatar_url'] },
      ],
      offset,
      limit: pageSize,
      order: [['like_count', 'DESC'], ['create_time', 'DESC']],
    });

    return { list: rows, total: count };
  }

  static async getDetail(id, userId) {
    const note = await Note.findByPk(id, {
      include: [
        { model: User, as: 'author', attributes: ['user_id', 'nickname', 'avatar_url'] },
        { model: Material, as: 'material', attributes: ['material_id', 'title'] },
      ],
    });

    if (!note) {
      throw new NotFoundError('笔记不存在');
    }

    if (!note.is_public && note.user_id !== userId) {
      throw new NotFoundError('笔记不存在');
    }

    return note;
  }

  static async create(userId, data) {
    const material = await Material.findByPk(data.material_id);
    if (!material || material.status !== 1) {
      throw new NotFoundError('资料不存在');
    }

    return Note.create({
      ...data,
      user_id: userId,
    });
  }

  static async update(id, userId, data) {
    const note = await Note.findByPk(id);
    if (!note) {
      throw new NotFoundError('笔记不存在');
    }

    if (note.user_id !== userId) {
      throw new NotFoundError('无权限修改');
    }

    await note.update(data);
    return note;
  }

  static async delete(id, userId) {
    const note = await Note.findByPk(id);
    if (!note) {
      throw new NotFoundError('笔记不存在');
    }

    if (note.user_id !== userId) {
      throw new NotFoundError('无权限删除');
    }

    await note.destroy();
    return true;
  }
}

module.exports = NoteService;
