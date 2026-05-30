import dotenv from 'dotenv';
dotenv.config();

import app from './app.js';
import db from './models/index.js';

const PORT = process.env.PORT || 3000;

async function start() {
  try {
    // 连接数据库并同步表结构
    await db.sequelize.authenticate();
    console.log('数据库连接成功');

    await db.sequelize.sync({ alter: true });
    console.log('数据库表同步完成');

    app.listen(PORT, () => {
      console.log(`服务器已启动: http://localhost:${PORT}`);
      console.log(`API 地址: http://localhost:${PORT}/api`);
    });
  } catch (err) {
    console.error('启动失败:', err);
    process.exit(1);
  }
}

start();
