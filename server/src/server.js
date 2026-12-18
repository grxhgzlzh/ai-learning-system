const app = require('./app');
const config = require('./config');
const { sequelize } = require('./models');
const logger = require('./utils/logger');

async function bootstrap() {
  try {
    // 校验数据库连接
    await sequelize.authenticate();
    logger.info('✓ MySQL 数据库连接成功');

    // 开发环境可使用 sync 自动建表；生产环境以 SQL 迁移脚本为准
    if (config.env === 'development') {
      // await sequelize.sync({ alter: true });
    }

    app.listen(config.port, () => {
      logger.info(`✓ 服务已启动: http://localhost:${config.port}`);
      logger.info(`✓ 环境: ${config.env}`);
    });
  } catch (error) {
    logger.error(`启动失败: ${error.message}`);
    process.exit(1);
  }
}

bootstrap();

// 进程异常兜底
process.on('unhandledRejection', (reason) => {
  logger.error(`未捕获的 Promise 异常: ${reason}`);
});

process.on('uncaughtException', (error) => {
  logger.error(`未捕获的异常: ${error.message}`, error);
  process.exit(1);
});
