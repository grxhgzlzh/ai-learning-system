const sequelize = require('../config/database');
const User = require('./User');
const Category = require('./Category');
const Material = require('./Material');
const Tag = require('./Tag');
const MaterialTag = require('./MaterialTag');
const LearningProgress = require('./LearningProgress');
const Note = require('./Note');
const Collection = require('./Collection');
const CollectionMaterial = require('./CollectionMaterial');
const Comment = require('./Comment');

// 定义关联关系
// 用户 - 资料（一对多）
User.hasMany(Material, { foreignKey: 'uploader_id', as: 'uploadedMaterials' });
Material.belongsTo(User, { foreignKey: 'uploader_id', as: 'uploader' });

// 分类 - 资料（一对多）
Category.hasMany(Material, { foreignKey: 'category_id', as: 'materials' });
Material.belongsTo(Category, { foreignKey: 'category_id', as: 'category' });

// 资料 - 标签（多对多）
Material.belongsToMany(Tag, { through: MaterialTag, foreignKey: 'material_id', otherKey: 'tag_id', as: 'tags' });
Tag.belongsToMany(Material, { through: MaterialTag, foreignKey: 'tag_id', otherKey: 'material_id', as: 'materials' });

// 用户 - 资料 学习进度（多对多）
User.belongsToMany(Material, { through: LearningProgress, foreignKey: 'user_id', otherKey: 'material_id', as: 'learningMaterials' });
Material.belongsToMany(User, { through: LearningProgress, foreignKey: 'material_id', otherKey: 'user_id', as: 'learners' });

// 用户 - 笔记（一对多）
User.hasMany(Note, { foreignKey: 'user_id', as: 'notes' });
Note.belongsTo(User, { foreignKey: 'user_id', as: 'author' });

// 资料 - 笔记（一对多）
Material.hasMany(Note, { foreignKey: 'material_id', as: 'notes' });
Note.belongsTo(Material, { foreignKey: 'material_id', as: 'material' });

// 用户 - 收藏夹（一对多）
User.hasMany(Collection, { foreignKey: 'user_id', as: 'collections' });
Collection.belongsTo(User, { foreignKey: 'user_id', as: 'owner' });

// 收藏夹 - 资料（多对多）
Collection.belongsToMany(Material, { through: CollectionMaterial, foreignKey: 'collection_id', otherKey: 'material_id', as: 'materials' });
Material.belongsToMany(Collection, { through: CollectionMaterial, foreignKey: 'material_id', otherKey: 'collection_id', as: 'collections' });

// 用户 - 评论（一对多）
User.hasMany(Comment, { foreignKey: 'user_id', as: 'comments' });
Comment.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// 资料 - 评论（一对多）
Material.hasMany(Comment, { foreignKey: 'material_id', as: 'comments' });
Comment.belongsTo(Material, { foreignKey: 'material_id', as: 'material' });

module.exports = {
  sequelize,
  User,
  Category,
  Material,
  Tag,
  MaterialTag,
  LearningProgress,
  Note,
  Collection,
  CollectionMaterial,
  Comment,
};
