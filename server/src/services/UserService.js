const { User, LearningProgress } = require('../models');
const { NotFoundError, ConflictError } = require('../utils/errors');
const { hashPassword, comparePassword } = require('../utils/password');

class UserService {
  static async getProfile(userId) {
    const user = await User.findByPk(userId, {
      attributes: { exclude: ['password_hash'] },
    });

    if (!user) {
      throw new NotFoundError('用户不存在');
    }

    return user;
  }

  static async getPublicInfo(userId) {
    const user = await User.findByPk(userId, {
      attributes: ['user_id', 'username', 'nickname', 'avatar_url', 'bio', 'user_role', 'create_time'],
    });

    if (!user || user.status !== 1) {
      throw new NotFoundError('用户不存在');
    }

    return user;
  }

  static async updateProfile(userId, data) {
    const user = await User.findByPk(userId);
    if (!user) {
      throw new NotFoundError('用户不存在');
    }

    // 不允许修改的字段
    delete data.username;
    delete data.password_hash;
    delete data.user_role;
    delete data.status;

    await user.update(data);
    const { password_hash, ...result } = user.toJSON();
    return result;
  }

  static async changePassword(userId, oldPassword, newPassword) {
    const user = await User.findByPk(userId);
    if (!user) {
      throw new NotFoundError('用户不存在');
    }

    const isValid = await comparePassword(oldPassword, user.password_hash);
    if (!isValid) {
      throw new ConflictError('原密码错误');
    }

    const newHash = await hashPassword(newPassword);
    await user.update({ password_hash: newHash });

    return true;
  }

  static async getStats(userId) {
    const totalMaterials = await LearningProgress.count({ where: { user_id: userId } });
    const completedCount = await LearningProgress.count({
      where: { user_id: userId, progress_status: 'completed' },
    });

    const totalMinutes = await LearningProgress.sum('total_study_minutes', {
      where: { user_id: userId },
    });

    return {
      total_materials: totalMaterials,
      completed_count: completedCount,
      in_progress_count: await LearningProgress.count({
        where: { user_id: userId, progress_status: 'in_progress' },
      }),
      total_study_minutes: totalMinutes || 0,
    };
  }

  // 管理员功能
  static async adminGetList({ page, pageSize, offset, keyword, role, status }) {
    const where = {};
    if (keyword) {
      const { Op } = require('sequelize');
      where[Op.or] = [
        { username: { [Op.like]: `%${keyword}%` } },
        { nickname: { [Op.like]: `%${keyword}%` } },
        { email: { [Op.like]: `%${keyword}%` } },
      ];
    }
    if (role) where.user_role = role;
    if (status !== undefined) where.status = status;

    const { count, rows } = await User.findAndCountAll({
      where,
      attributes: { exclude: ['password_hash'] },
      offset,
      limit: pageSize,
      order: [['create_time', 'DESC']],
    });

    return { list: rows, total: count };
  }

  static async adminUpdateStatus(userId, status) {
    const user = await User.findByPk(userId);
    if (!user) {
      throw new NotFoundError('用户不存在');
    }
    await user.update({ status });
    return true;
  }
}

module.exports = UserService;
