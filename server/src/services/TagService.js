const { Tag, MaterialTag, Material } = require('../models');
const { Op } = require('sequelize');

class TagService {
  static async getList({ page, pageSize, offset, keyword }) {
    const where = {};
    if (keyword) {
      where.tag_name = { [Op.like]: `%${keyword}%` };
    }

    const { count, rows } = await Tag.findAndCountAll({
      where,
      offset,
      limit: pageSize,
      order: [['use_count', 'DESC']],
    });

    return { list: rows, total: count };
  }

  static async getHot(limit = 20) {
    const tags = await Tag.findAll({
      order: [['use_count', 'DESC']],
      limit,
    });
    return tags;
  }

  static async getMaterials(tagId, { page, pageSize, offset }) {
    const { count, rows } = await Material.findAndCountAll({
      where: { status: 1 },
      include: [
        {
          model: Tag,
          as: 'tags',
          where: { tag_id: tagId },
          through: { attributes: [] },
        },
      ],
      offset,
      limit: pageSize,
      order: [['create_time', 'DESC']],
      distinct: true,
    });

    return { list: rows, total: count };
  }

  static async create(tagName, tagColor) {
    const [tag] = await Tag.findOrCreate({
      where: { tag_name: tagName },
      defaults: { tag_name: tagName, tag_color: tagColor },
    });
    return tag;
  }
}

module.exports = TagService;
