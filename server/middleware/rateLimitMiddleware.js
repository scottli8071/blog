import rateLimit from 'express-rate-limit';

// 全局速率限制
export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 200,
  message: {
    success: false,
    message: '请求过于频繁，请15分钟后再试',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// 管理员登录限制
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: {
    success: false,
    message: '登录尝试过多，请15分钟后再试',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// 评论接口限制
export const commentLimiter = rateLimit({
  windowMs: 60 * 1000, // 1分钟
  max: 3,
  message: {
    success: false,
    message: '评论过于频繁，请稍后再试',
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.ip,
});
