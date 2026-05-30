import db from '../models/index.js';
import { success, error } from '../utils/responseHandler.js';

const { Setting } = db;

const PUBLIC_SETTINGS = ['site_title', 'site_description', 'posts_per_page'];

export const getPublicSettings = async (req, res, next) => {
  try {
    const settings = await Setting.findAll({
      where: { key: PUBLIC_SETTINGS },
      attributes: ['key', 'value'],
    });
    const result = {};
    settings.forEach((s) => { result[s.key] = s.value; });
    return success(res, result);
  } catch (err) {
    next(err);
  }
};

export const getAllSettings = async (req, res, next) => {
  try {
    const settings = await Setting.findAll({ attributes: ['id', 'key', 'value', 'updated_at'] });
    return success(res, settings);
  } catch (err) {
    next(err);
  }
};

export const updateSettings = async (req, res, next) => {
  try {
    const updates = req.body;
    if (!Array.isArray(updates)) {
      return error(res, '请求数据格式错误', 400);
    }

    for (const item of updates) {
      await Setting.update(
        { value: String(item.value) },
        { where: { key: item.key } }
      );
    }

    return success(res, null, '设置已更新');
  } catch (err) {
    next(err);
  }
};

export const getDashboardStats = async (req, res, next) => {
  try {
    const { Post, Comment, Media } = db;
    const [postCount, commentCount, viewTotal, mediaCount] = await Promise.all([
      Post.count(),
      Comment.count({ where: { status: 'approved' } }),
      Post.sum('view_count') || 0,
      Media.count(),
    ]);

    return success(res, { postCount, commentCount, viewTotal, mediaCount });
  } catch (err) {
    next(err);
  }
};
