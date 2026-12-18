const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Material = sequelize.define('Material', {
  material_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    primaryKey: true,
    autoIncrement: true,
  },
  title: {
    type: DataTypes.STRING(200),
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  material_type: {
    type: DataTypes.ENUM('course', 'book', 'paper', 'video', 'article', 'tutorial', 'dataset', 'tool'),
    allowNull: false,
  },
  author: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  publisher: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  source_url: {
    type: DataTypes.STRING(500),
    allowNull: true,
  },
  file_url: {
    type: DataTypes.STRING(500),
    allowNull: true,
  },
  cover_image_url: {
    type: DataTypes.STRING(500),
    allowNull: true,
  },
  difficulty: {
    type: DataTypes.ENUM('beginner', 'intermediate', 'advanced'),
    allowNull: false,
    defaultValue: 'beginner',
  },
  duration_minutes: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: true,
  },
  publish_date: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  language: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: '中文',
  },
  category_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
  },
  uploader_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
  },
  view_count: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
    defaultValue: 0,
  },
  download_count: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
    defaultValue: 0,
  },
  like_count: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
    defaultValue: 0,
  },
  avg_rating: {
    type: DataTypes.DECIMAL(2, 1),
    allowNull: false,
    defaultValue: 0.0,
  },
  rating_count: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
    defaultValue: 0,
  },
  status: {
    type: DataTypes.TINYINT,
    allowNull: false,
    defaultValue: 1,
  },
  is_featured: {
    type: DataTypes.TINYINT,
    allowNull: false,
    defaultValue: 0,
  },
}, {
  tableName: 'material',
  timestamps: true,
  createdAt: 'create_time',
  updatedAt: 'update_time',
});

module.exports = Material;
