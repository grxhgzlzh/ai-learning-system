const { Comment, User, Material, sequelize } = require('../models');
const { NotFoundError } = require('../utils/errors');

class CommentService {
  static async getList({ page, pageSize, offset, materialId }) {
    const where = { material_id: materialId, status: 1, parent_comment_id: null };

    const { count, rows } = await Comment.findAndCountAll({
      where,
      include: [
        { model: User, as: 'user', attributes: ['user_id', 'nickname', 'avatar_url'] },
        {
          model: Comment,
          as: 'replies',
          where: { status: 1 },
          required: false,
          include: [{ model: User, as: 'user', attributes: ['user_id', 'nickname', 'avatar_url'] }],
          limit: 5,
          order: [['create_time', 'ASC']],
        },
      ],
      offset,
      limit: pageSize,
      order: [['create_time', 'DESC']],
      distinct: true,
    });

    return { list: rows, total: count };
  }

  static async create(materialId, userId, data) {
    const material = await Material.findByPk(materialId);
    if (!material || material.status !== 1) {
      throw new NotFoundError('资料不存在');
    }

    const comment = await sequelize.transaction(async (t) => {
      const newComment = await Comment.create(
        {
          material_id: materialId,
          user_id: userId,
          content: data.content,
          rating: data.rating || null,
          parent_comment_id: data.parent_comment_id || null,
        },
        { transaction: t }
      );

      // 如果有评分，更新资料的平均评分
      if (data.rating) {
        const avgResult = await Comment.findOne({
          where: { material_id: materialId, status: 1, rating: { [require('sequelize').Op.not]: null } },
          attributes: [
            [sequelize.fn('AVG', sequelize.col('rating')), 'avg_rating'],
            [sequelize.fn('COUNT', sequelize.col('comment_id')), 'rating_count'],
          ],
          raw: true,
          transaction: t,
        });

        await material.update(
          {
            avg_rating: parseFloat(avgResult.avg_rating) || 0,
            rating_count: parseInt(avgResult.rating_count) || 0,
          },
          { transaction: t }
        );
      }

      return newComment;
    });

    return Comment.findByPk(comment.comment_id, {
      include: [{ model: User, as: 'user', attributes: ['user_id', 'nickname', 'avatar_url'] }],
    });
  }

  static async delete(id, userId, isAdmin = false) {
    const comment = await Comment.findByPk(id);
    if (!comment) {
      throw new NotFoundError('评论不存在');
    }

    if (!isAdmin && comment.user_id !== userId) {
      throw new NotFoundError('无权限删除');
    }

    await comment.update({ status: 0 });
    return true;
  }

  static async like(id) {
    const comment = await Comment.findByPk(id);
    if (!comment || comment.status !== 1) {
      throw new NotFoundError('评论不存在');
    }

    await comment.increment('like_count');
    return { like_count: comment.like_count + 1 };
  }
}

module.exports = CommentService;
