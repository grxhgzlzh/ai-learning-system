const { LearningProgress, Material, Category } = require('../models');
const { NotFoundError } = require('../utils/errors');
const { Op } = require('sequelize');

class LearningProgressService {
  static async getMyList(userId, { page, pageSize, offset, status }) {
    const where = { user_id: userId };
    if (status) where.progress_status = status;

    const { count, rows } = await LearningProgress.findAndCountAll({
      where,
      include: [
        {
          model: Material,
          as: 'material',
          where: { status: 1 },
          attributes: ['material_id', 'title', 'cover_image_url', 'difficulty', 'duration_minutes'],
          include: [{ model: Category, as: 'category', attributes: ['category_id', 'category_name'] }],
        },
      ],
      offset,
      limit: pageSize,
      order: [['last_study_time', 'DESC']],
      distinct: true,
    });

    return { list: rows, total: count };
  }

  static async getDetail(userId, materialId) {
    const progress = await LearningProgress.findOne({
      where: { user_id: userId, material_id: materialId },
    });

    return progress || null;
  }

  static async start(userId, materialId) {
    const material = await Material.findByPk(materialId);
    if (!material || material.status !== 1) {
      throw new NotFoundError('资料不存在');
    }

    const [progress, created] = await LearningProgress.findOrCreate({
      where: { user_id: userId, material_id: materialId },
      defaults: {
        progress_status: 'in_progress',
        start_time: new Date(),
        last_study_time: new Date(),
      },
    });

    if (!created && progress.progress_status === 'not_started') {
      await progress.update({
        progress_status: 'in_progress',
        start_time: new Date(),
        last_study_time: new Date(),
      });
    } else {
      await progress.update({ last_study_time: new Date() });
    }

    return progress;
  }

  static async update(userId, materialId, data) {
    const progress = await LearningProgress.findOne({
      where: { user_id: userId, material_id: materialId },
    });

    if (!progress) {
      throw new NotFoundError('学习记录不存在');
    }

    const updateData = { ...data, last_study_time: new Date() };

    if (data.progress_percent >= 100) {
      updateData.progress_status = 'completed';
      updateData.complete_time = new Date();
    }

    await progress.update(updateData);
    return progress;
  }

  static async complete(userId, materialId) {
    const progress = await LearningProgress.findOne({
      where: { user_id: userId, material_id: materialId },
    });

    if (!progress) {
      throw new NotFoundError('学习记录不存在');
    }

    await progress.update({
      progress_status: 'completed',
      progress_percent: 100,
      complete_time: new Date(),
      last_study_time: new Date(),
    });

    return progress;
  }

  static async getStats(userId) {
    const total = await LearningProgress.count({ where: { user_id: userId } });
    const completed = await LearningProgress.count({
      where: { user_id: userId, progress_status: 'completed' },
    });
    const inProgress = await LearningProgress.count({
      where: { user_id: userId, progress_status: 'in_progress' },
    });

    const totalMinutesResult = await LearningProgress.sum('total_study_minutes', {
      where: { user_id: userId },
    });

    return {
      total_materials: total,
      completed_count: completed,
      in_progress_count: inProgress,
      total_study_minutes: totalMinutesResult || 0,
    };
  }
}

module.exports = LearningProgressService;
