import { error } from '../utils/responseHandler.js';

const errorHandler = (err, req, res, _next) => {
  console.error(`[Error] ${new Date().toISOString()}:`, err);

  // Sequelize validation error
  if (err.name === 'SequelizeValidationError') {
    const errors = err.errors.map((e) => e.message);
    return error(res, '数据验证失败', 400, errors);
  }

  // Sequelize unique constraint
  if (err.name === 'SequelizeUniqueConstraintError') {
    return error(res, '数据已存在，请检查是否重复', 409);
  }

  // JWT error
  if (err.name === 'JsonWebTokenError') {
    return error(res, '认证信息无效', 401);
  }

  // Multer file size
  if (err.code === 'LIMIT_FILE_SIZE') {
    return error(res, '文件大小超出限制', 400);
  }

  // Default
  const statusCode = err.statusCode || 500;
  const message = process.env.NODE_ENV === 'development'
    ? err.message
    : '服务器内部错误';
  return error(res, message, statusCode);
};

export default errorHandler;
