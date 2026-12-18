const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Comment = sequelize.define('Comment', {
  comment_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    primaryKey: true,
    autoIncrement: true,
  },
  user_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
  },
  material_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  rating: {
    type: DataTypes.TINYINT.UNSIGNED,
    allowNull: true,
  },
  parent_comment_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: true,
  },
  like_count: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
    defaultValue: 0,
  },
  status: {
    type: DataTypes.TINYINT,
    allowNull: false,
    defaultValue: 1,
  },
}, {
  tableName: 'comment',
  timestamps: true,
  createdAt: 'create_time',
  updatedAt: 'update_time',
});

// 自关联：评论回复
Comment.hasMany(Comment, {
  as: 'replies',
  foreignKey: 'parent_comment_id',
});
Comment.belongsTo(Comment, {
  as: 'parent',
  foreignKey: 'parent_comment_id',
});

module.exports = Comment;
