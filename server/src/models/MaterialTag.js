const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const MaterialTag = sequelize.define('MaterialTag', {
  material_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    primaryKey: true,
    allowNull: false,
  },
  tag_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    primaryKey: true,
    allowNull: false,
  },
}, {
  tableName: 'material_tag',
  timestamps: true,
  createdAt: 'create_time',
  updatedAt: false,
});

module.exports = MaterialTag;
