/**
 * 数据库初始化脚本
 * 1. 连接 MySQL 服务（不指定库），创建数据库（如不存在）
 * 2. 通过 Sequelize 模型自动建表（幂等：不覆盖已有数据）
 *
 * 使用方式：
 *   npm run db:init
 * 前置条件：.env 中已配置数据库连接信息
 */
require('dotenv').config();
const mysql = require('mysql2/promise');
const config = require('../src/config');
const { sequelize } = require('../src/models');
const logger = require('../src/utils/logger');

async function initDatabase() {
  const connection = await mysql.createConnection({
    host: config.database.host,
    port: config.database.port,
    user: config.database.user,
    password: config.database.password,
    multipleStatements: true,
  });

  await connection.query(
    `CREATE DATABASE IF NOT EXISTS \`${config.database.name}\`
     DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
  );
  logger.info(`✓ 数据库 ${config.database.name} 已就绪`);
  await connection.end();

  // 自动建表（force: false，不会删除已有数据）
  await sequelize.sync();
  logger.info('✓ 数据表结构同步完成');
}

initDatabase()
  .then(() => {
    logger.info('数据库初始化完成');
    process.exit(0);
  })
  .catch((error) => {
    logger.error(`数据库初始化失败: ${error.message}`);
    process.exit(1);
  });
