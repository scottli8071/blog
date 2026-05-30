import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

import routes from './routes/index.js';
import { globalLimiter } from './middleware/rateLimitMiddleware.js';
import errorHandler from './middleware/errorMiddleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();

// 安全头
app.use(helmet({
  contentSecurityPolicy: false, // 开发阶段关闭，生产环境配置
}));

// 跨域
app.use(cors({
  origin: process.env.NODE_ENV === 'production'
    ? false
    : ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true,
}));

// 请求体大小限制
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// 日志
app.use(morgan('dev'));

// 全局速率限制
app.use(globalLimiter);

// 静态文件（上传目录）
app.use('/uploads', express.static(join(__dirname, 'uploads')));

// API 路由
app.use('/api', routes);

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: '服务运行正常' });
});

// 404
app.use('/api', (req, res) => {
  res.status(404).json({ success: false, message: '接口不存在' });
});

// 生产环境：托管前端静态文件
if (process.env.NODE_ENV === 'production') {
  const clientDist = join(__dirname, '../client/dist');
  app.use(express.static(clientDist));
  app.get('*', (req, res) => {
    res.sendFile(join(clientDist, 'index.html'));
  });
}

// 全局错误处理
app.use(errorHandler);

export default app;
