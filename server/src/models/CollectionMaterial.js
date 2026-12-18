const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const CollectionMaterial = sequelize.define('CollectionMaterial', {
  collection_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    primaryKey: true,
    allowNull: false,
  },
  material_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    primaryKey: true,
    allowNull: false,
  },
  add_time: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  },
}, {
  tableName: 'collection_material',
  timestamps: false,
});

module.exports = CollectionMaterial;
