const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Tag = sequelize.define('Tag', {
  tag_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    primaryKey: true,
    autoIncrement: true,
  },
  tag_name: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true,
  },
  tag_color: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: '#3b82f6',
  },
  use_count: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
    defaultValue: 0,
  },
}, {
  tableName: 'tag',
  timestamps: true,
  createdAt: 'create_time',
  updatedAt: false,
});

module.exports = Tag;
