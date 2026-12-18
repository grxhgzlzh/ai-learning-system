const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Collection = sequelize.define('Collection', {
  collection_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    primaryKey: true,
    autoIncrement: true,
  },
  user_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
  },
  collection_name: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  description: {
    type: DataTypes.STRING(500),
    allowNull: true,
  },
  cover_url: {
    type: DataTypes.STRING(500),
    allowNull: true,
  },
  is_public: {
    type: DataTypes.TINYINT,
    allowNull: false,
    defaultValue: 0,
  },
  item_count: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
    defaultValue: 0,
  },
}, {
  tableName: 'collection',
  timestamps: true,
  createdAt: 'create_time',
  updatedAt: 'update_time',
});

module.exports = Collection;
