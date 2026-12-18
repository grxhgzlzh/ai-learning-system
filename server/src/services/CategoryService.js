const { Category } = require('../models');
const { NotFoundError, ConflictError } = require('../utils/errors');

class CategoryService {
  static async getTree() {
    const categories = await Category.findAll({
      where: { status: 1 },
      order: [['sort_order', 'ASC'], ['category_id', 'ASC']],
    });

    return buildTree(categories);
  }

  static async getList({ page, pageSize, offset, parentId }) {
    const where = { status: 1 };
    if (parentId !== undefined) {
      where.parent_id = parentId;
    }

    const { count, rows } = await Category.findAndCountAll({
      where,
      offset,
      limit: pageSize,
      order: [['sort_order', 'ASC']],
    });

    return { list: rows, total: count };
  }

  static async getDetail(id) {
    const category = await Category.findByPk(id, {
      include: [
        { model: Category, as: 'children', where: { status: 1 }, required: false },
        { model: Category, as: 'parent', attributes: ['category_id', 'category_name'] },
      ],
    });

    if (!category || category.status !== 1) {
      throw new NotFoundError('分类不存在');
    }

    return category;
  }

  static async create(data) {
    const existing = await Category.findOne({
      where: {
        category_name: data.category_name,
        parent_id: data.parent_id || null,
      },
    });

    if (existing) {
      throw new ConflictError('同级分类名称已存在');
    }

    return Category.create(data);
  }

  static async update(id, data) {
    const category = await Category.findByPk(id);
    if (!category) {
      throw new NotFoundError('分类不存在');
    }

    await category.update(data);
    return category;
  }

  static async delete(id) {
    const category = await Category.findByPk(id);
    if (!category) {
      throw new NotFoundError('分类不存在');
    }

    const childCount = await Category.count({ where: { parent_id: id } });
    if (childCount > 0) {
      throw new ConflictError('请先删除子分类');
    }

    await category.update({ status: 0 });
    return true;
  }
}

function buildTree(categories) {
  const map = new Map();
  const roots = [];

  categories.forEach((cat) => {
    map.set(cat.category_id, { ...cat.toJSON(), children: [] });
  });

  categories.forEach((cat) => {
    const node = map.get(cat.category_id);
    if (cat.parent_id && map.has(cat.parent_id)) {
      map.get(cat.parent_id).children.push(node);
    } else if (!cat.parent_id) {
      roots.push(node);
    }
  });

  return roots;
}

module.exports = CategoryService;
