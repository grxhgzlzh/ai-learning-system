const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
  user_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    primaryKey: true,
    autoIncrement: true,
    comment: '用户ID',
  },
  username: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true,
    comment: '用户名',
  },
  password_hash: {
    type: DataTypes.STRING(255),
    allowNull: false,
    comment: '密码哈希',
  },
  email: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true,
    validate: { isEmail: true },
    comment: '邮箱',
  },
  nickname: {
    type: DataTypes.STRING(50),
    allowNull: false,
    comment: '昵称',
  },
  avatar_url: {
    type: DataTypes.STRING(255),
    allowNull: true,
    comment: '头像URL',
  },
  bio: {
    type: DataTypes.STRING(500),
    allowNull: true,
    comment: '个人简介',
  },
  user_role: {
    type: DataTypes.ENUM('student', 'teacher', 'admin'),
    allowNull: false,
    defaultValue: 'student',
    comment: '用户角色',
  },
  status: {
    type: DataTypes.TINYINT,
    allowNull: false,
    defaultValue: 1,
    comment: '状态：1-正常 0-禁用',
  },
}, {
  tableName: 'user',
  timestamps: true,
  createdAt: 'create_time',
  updatedAt: 'update_time',
});

module.exports = User;
