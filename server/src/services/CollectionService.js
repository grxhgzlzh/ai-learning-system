const { Collection, CollectionMaterial, Material, sequelize } = require('../models');
const { NotFoundError, ConflictError } = require('../utils/errors');

class CollectionService {
  static async getMyList(userId, { page, pageSize, offset }) {
    const { count, rows } = await Collection.findAndCountAll({
      where: { user_id: userId },
      offset,
      limit: pageSize,
      order: [['update_time', 'DESC']],
    });

    return { list: rows, total: count };
  }

  static async getDetail(id, userId) {
    const collection = await Collection.findByPk(id, {
      include: [
        {
          model: Material,
          as: 'materials',
          where: { status: 1 },
          required: false,
          through: { attributes: ['add_time'] },
          order: [['add_time', 'DESC']],
        },
      ],
    });

    if (!collection) {
      throw new NotFoundError('收藏夹不存在');
    }

    if (!collection.is_public && collection.user_id !== userId) {
      throw new NotFoundError('收藏夹不存在');
    }

    return collection;
  }

  static async create(userId, data) {
    return Collection.create({
      ...data,
      user_id: userId,
    });
  }

  static async update(id, userId, data) {
    const collection = await Collection.findByPk(id);
    if (!collection) {
      throw new NotFoundError('收藏夹不存在');
    }

    if (collection.user_id !== userId) {
      throw new NotFoundError('无权限修改');
    }

    await collection.update(data);
    return collection;
  }

  static async delete(id, userId) {
    const collection = await Collection.findByPk(id);
    if (!collection) {
      throw new NotFoundError('收藏夹不存在');
    }

    if (collection.user_id !== userId) {
      throw new NotFoundError('无权限删除');
    }

    await collection.destroy();
    return true;
  }

  static async addMaterial(id, userId, materialId) {
    const collection = await Collection.findByPk(id);
    if (!collection || collection.user_id !== userId) {
      throw new NotFoundError('收藏夹不存在');
    }

    const material = await Material.findByPk(materialId);
    if (!material || material.status !== 1) {
      throw new NotFoundError('资料不存在');
    }

    const existing = await CollectionMaterial.findOne({
      where: { collection_id: id, material_id: materialId },
    });

    if (existing) {
      throw new ConflictError('资料已在收藏夹中');
    }

    await sequelize.transaction(async (t) => {
      await CollectionMaterial.create(
        { collection_id: id, material_id: materialId },
        { transaction: t }
      );
      await collection.increment('item_count', { transaction: t });
    });

    return true;
  }

  static async removeMaterial(id, userId, materialId) {
    const collection = await Collection.findByPk(id);
    if (!collection || collection.user_id !== userId) {
      throw new NotFoundError('收藏夹不存在');
    }

    const result = await CollectionMaterial.destroy({
      where: { collection_id: id, material_id: materialId },
    });

    if (result > 0) {
      await collection.decrement('item_count');
    }

    return true;
  }
}

module.exports = CollectionService;
