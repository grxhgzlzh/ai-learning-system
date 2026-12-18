const { Op } = require('sequelize');
const { Material, Category, User, Tag, MaterialTag, sequelize } = require('../models');
const { NotFoundError } = require('../utils/errors');

class MaterialService {
  static async getList({ page, pageSize, offset, keyword, categoryId, type, difficulty, sortBy = 'create_time', sortOrder = 'DESC', tagId }) {
    const where = { status: 1 };

    if (keyword) {
      where[Op.or] = [
        { title: { [Op.like]: `%${keyword}%` } },
        { description: { [Op.like]: `%${keyword}%` } },
      ];
    }

    if (categoryId) {
      where.category_id = categoryId;
    }

    if (type) {
      where.material_type = type;
    }

    if (difficulty) {
      where.difficulty = difficulty;
    }

    const validSortFields = ['create_time', 'view_count', 'like_count', 'avg_rating'];
    const orderField = validSortFields.includes(sortBy) ? sortBy : 'create_time';
    const orderDir = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    const include = [
      { model: Category, as: 'category', attributes: ['category_id', 'category_name'] },
      { model: User, as: 'uploader', attributes: ['user_id', 'nickname', 'avatar_url'] },
      { model: Tag, as: 'tags', through: { attributes: [] }, attributes: ['tag_id', 'tag_name', 'tag_color'] },
    ];

    // 按标签筛选
    if (tagId) {
      include[2].where = { tag_id: tagId };
    }

    const { count, rows } = await Material.findAndCountAll({
      where,
      include,
      offset,
      limit: pageSize,
      order: [[orderField, orderDir]],
      distinct: true,
    });

    return { list: rows, total: count };
  }

  static async getDetail(id) {
    const material = await Material.findByPk(id, {
      include: [
        { model: Category, as: 'category', attributes: ['category_id', 'category_name'] },
        { model: User, as: 'uploader', attributes: ['user_id', 'nickname', 'avatar_url'] },
        { model: Tag, as: 'tags', through: { attributes: [] }, attributes: ['tag_id', 'tag_name', 'tag_color'] },
      ],
    });

    if (!material || material.status !== 1) {
      throw new NotFoundError('资料不存在');
    }

    // 增加浏览量
    await material.increment('view_count');

    return material;
  }

  static async create(data, uploaderId) {
    const { tags, ...materialData } = data;

    const result = await sequelize.transaction(async (t) => {
      const material = await Material.create(
        { ...materialData, uploader_id: uploaderId },
        { transaction: t }
      );

      if (tags && tags.length > 0) {
        const tagRecords = await Promise.all(
          tags.map(async (tagName) => {
            const [tag] = await Tag.findOrCreate({
              where: { tag_name: tagName },
              defaults: { tag_name: tagName },
              transaction: t,
            });
            await tag.increment('use_count', { transaction: t });
            return tag;
          })
        );
        await material.setTags(tagRecords, { transaction: t });
      }

      return material;
    });

    return result;
  }

  static async update(id, data, userId) {
    const material = await Material.findByPk(id);
    if (!material) {
      throw new NotFoundError('资料不存在');
    }

    if (material.uploader_id !== userId) {
      throw new NotFoundError('无权限修改');
    }

    await material.update(data);
    return material;
  }

  static async delete(id, userId, isAdmin = false) {
    const material = await Material.findByPk(id);
    if (!material) {
      throw new NotFoundError('资料不存在');
    }

    if (!isAdmin && material.uploader_id !== userId) {
      throw new NotFoundError('无权限删除');
    }

    await material.update({ status: 0 });
    return true;
  }

  static async getFeatured() {
    const materials = await Material.findAll({
      where: { status: 1, is_featured: 1 },
      include: [
        { model: Category, as: 'category', attributes: ['category_id', 'category_name'] },
      ],
      limit: 8,
      order: [['create_time', 'DESC']],
    });
    return materials;
  }

  static async like(id, userId) {
    const material = await Material.findByPk(id);
    if (!material || material.status !== 1) {
      throw new NotFoundError('资料不存在');
    }

    // 简化实现：每次点赞累加；完整项目可引入 material_like 关联表记录点赞用户
    await material.increment('like_count');
    return { like_count: material.like_count + 1 };
  }
}

module.exports = MaterialService;
