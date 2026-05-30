export const success = (res, data, message = '操作成功', statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    data,
    message,
  });
};

export const successWithPagination = (res, data, pagination, message = '操作成功') => {
  return res.status(200).json({
    success: true,
    data,
    pagination,
    message,
  });
};

export const error = (res, message = '操作失败', statusCode = 400, errors = null) => {
  const response = {
    success: false,
    message,
  };
  if (errors) response.errors = errors;
  return res.status(statusCode).json(response);
};

export const unauthorized = (res, message = '未授权，请先登录') => {
  return res.status(401).json({ success: false, message });
};

export const forbidden = (res, message = '权限不足') => {
  return res.status(403).json({ success: false, message });
};

export const notFound = (res, message = '资源不存在') => {
  return res.status(404).json({ success: false, message });
};

export const tooManyRequests = (res, message = '请求过于频繁，请稍后再试') => {
  return res.status(429).json({ success: false, message });
};
