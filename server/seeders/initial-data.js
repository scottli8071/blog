import dotenv from 'dotenv';
dotenv.config();

import bcrypt from 'bcryptjs';
import db from '../models/index.js';

const { sequelize, Admin, Setting } = db;

const defaultSettings = [
  { key: 'site_title', value: '我的个人博客' },
  { key: 'site_description', value: '记录生活与技术' },
  { key: 'posts_per_page', value: '10' },
  { key: 'comment_max_per_day', value: '20' },
  { key: 'comment_max_length', value: '1000' },
  { key: 'comment_min_length', value: '2' },
  { key: 'comment_need_approval', value: 'false' },
  { key: 'upload_max_image_size', value: '5242880' },
  { key: 'upload_max_video_size', value: '104857600' },
  { key: 'upload_max_audio_size', value: '20971520' },
  { key: 'upload_total_max_gb', value: '5' },
  { key: 'rate_limit_window_min', value: '15' },
  { key: 'rate_limit_max_requests', value: '100' },
];

async function seed() {
  try {
    await sequelize.authenticate();
    console.log('数据库连接成功');

    await sequelize.sync({ alter: true });
    console.log('数据库表同步完成');

    // 创建管理员
    const existingAdmin = await Admin.findOne({ where: { username: 'admin' } });
    if (!existingAdmin) {
      const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS) || 12;
      const passwordHash = await bcrypt.hash('admin123', saltRounds);
      await Admin.create({
        username: 'admin',
        password_hash: passwordHash,
      });
      console.log('管理员账号创建成功 (用户名: admin, 密码: admin123)');
    } else {
      console.log('管理员账号已存在，跳过创建');
    }

    // 创建默认设置
    for (const setting of defaultSettings) {
      await Setting.findOrCreate({
        where: { key: setting.key },
        defaults: { value: setting.value },
      });
    }
    console.log('默认设置初始化完成');

    console.log('\n种子数据初始化完成！');
    process.exit(0);
  } catch (err) {
    console.error('种子数据初始化失败:', err);
    process.exit(1);
  }
}

seed();
