const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const LearningProgress = sequelize.define('LearningProgress', {
  user_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    primaryKey: true,
    allowNull: false,
  },
  material_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    primaryKey: true,
    allowNull: false,
  },
  progress_status: {
    type: DataTypes.ENUM('not_started', 'in_progress', 'completed', 'paused'),
    allowNull: false,
    defaultValue: 'not_started',
  },
  progress_percent: {
    type: DataTypes.TINYINT.UNSIGNED,
    allowNull: false,
    defaultValue: 0,
  },
  total_study_minutes: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
    defaultValue: 0,
  },
  last_study_time: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  start_time: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  complete_time: {
    type: DataTypes.DATE,
    allowNull: true,
  },
}, {
  tableName: 'learning_progress',
  timestamps: true,
  createdAt: 'create_time',
  updatedAt: 'update_time',
});

module.exports = LearningProgress;
