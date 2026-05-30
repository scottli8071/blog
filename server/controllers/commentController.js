import { Op } from 'sequelize';
import db from '../models/index.js';
import { success, successWithPagination, error, notFound, tooManyRequests } from '../utils/responseHandler.js';
import { getPaginationResponse } from '../middleware/paginateMiddleware.js';

const { Comment, Post, Setting } = db;

async function getSetting(key, defaultVal) {
  const s = await Setting.findOne({ where: { key } });
  return s ? parseInt(s.value) : defaultVal;
}

// 检查 IP 频率限制
async function checkIpRateLimit(ip) {
  const maxPerDay = await getSetting('comment_max_per_day', 20);
  const minLength = await getSetting('comment_min_length', 2);
  const maxLength = await getSetting('comment_max_length', 1000);

  // 今日已评论数
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayCount = await Comment.count({
    where: {
      ip_address: ip,
      created_at: { [Op.gte]: today },
    },
  });

  if (todayCount >= maxPerDay) {
    return { allowed: false, message: `今日评论已达上限（${maxPerDay}条）` };
  }

  // 短时窗口：60秒内最多3条
  const oneMinAgo = new Date(Date.now() - 60 * 1000);
  const recentCount = await Comment.count({
    where: {
      ip_address: ip,
      created_at: { [Op.gte]: oneMinAgo },
    },
  });
  if (recentCount >= 3) {
    return { allowed: false, message: '评论过于频繁，请稍后再试' };
  }

  return { allowed: true, minLength, maxLength };
}

// PUBLIC: 获取文章评论
export const listPostComments = async (req, res, next) => {
  try {
    const { page, limit, offset } = req.pagination;
    const { postId } = req.params;

    const { count, rows } = await Comment.findAndCountAll({
      where: { post_id: postId, status: 'approved' },
      order: [['created_at', 'ASC']],
      limit,
      offset,
    });

    // 构建嵌套结构
    const tree = buildCommentTree(rows);

    return successWithPagination(res, tree, getPaginationResponse(count, page, limit));
  } catch (err) {
    next(err);
  }
};

// PUBLIC: 发表评论
export const createComment = async (req, res, next) => {
  try {
    const ip = req.ip || req.connection.remoteAddress;
    const rateCheck = await checkIpRateLimit(ip);
    if (!rateCheck.allowed) {
      return tooManyRequests(res, rateCheck.message);
    }

    const { content, nickname, email, parent_id } = req.body;

    if (!nickname || nickname.trim().length === 0) {
      return error(res, '请输入昵称', 400);
    }
    if (!content || content.length < rateCheck.minLength) {
      return error(res, `评论内容至少 ${rateCheck.minLength} 个字`, 400);
    }
    if (content.length > rateCheck.maxLength) {
      return error(res, `评论内容不能超过 ${rateCheck.maxLength} 个字`, 400);
    }

    const needApproval = (await getSetting('comment_need_approval', 0)) === 1;
    const postId = req.params.postId || req.body.post_id || null;

    const comment = await Comment.create({
      content: content.trim(),
      nickname: nickname.trim().slice(0, 100),
      email: email || null,
      post_id: postId,
      parent_id: parent_id || null,
      status: needApproval ? 'pending' : 'approved',
      ip_address: ip,
      user_agent: req.headers['user-agent']?.slice(0, 500) || null,
    });

    return success(res, comment, needApproval ? '评论已提交，等待审核' : '评论成功', 201);
  } catch (err) {
    next(err);
  }
};

// PUBLIC: 留言板列表
export const listGuestbook = async (req, res, next) => {
  try {
    const { page, limit, offset } = req.pagination;

    const { count, rows } = await Comment.findAndCountAll({
      where: { post_id: null, status: 'approved' },
      order: [['created_at', 'DESC']],
      limit,
      offset,
    });

    return successWithPagination(res, rows, getPaginationResponse(count, page, limit));
  } catch (err) {
    next(err);
  }
};

// PUBLIC: 留言板发表
export const createGuestbook = async (req, res, next) => {
  try {
    req.params.postId = null;
    req.body.post_id = null;
    return await createComment(req, res, next);
  } catch (err) {
    next(err);
  }
};

// ADMIN: 所有评论列表
export const listAllComments = async (req, res, next) => {
  try {
    const { page, limit, offset } = req.pagination;
    const { status, post_id } = req.query;

    const where = {};
    if (status) where.status = status;
    if (post_id) where.post_id = post_id;

    const { count, rows } = await Comment.findAndCountAll({
      where,
      order: [['created_at', 'DESC']],
      limit,
      offset,
      include: [{ model: Post, as: 'post', attributes: ['id', 'title', 'slug'] }],
    });

    return successWithPagination(res, rows, getPaginationResponse(count, page, limit));
  } catch (err) {
    next(err);
  }
};

// ADMIN: 审核评论
export const updateCommentStatus = async (req, res, next) => {
  try {
    const comment = await Comment.findByPk(req.params.id);
    if (!comment) return notFound(res, '评论不存在');

    const { status } = req.body;
    if (!['approved', 'pending', 'spam'].includes(status)) {
      return error(res, '无效的状态', 400);
    }

    await comment.update({ status });
    return success(res, comment, '状态已更新');
  } catch (err) {
    next(err);
  }
};

// ADMIN: 删除评论
export const deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findByPk(req.params.id);
    if (!comment) return notFound(res, '评论不存在');

    await comment.destroy();
    return success(res, null, '评论已删除');
  } catch (err) {
    next(err);
  }
};

// 构建嵌套评论树
function buildCommentTree(comments) {
  const map = {};
  const roots = [];

  comments.forEach((c) => { map[c.id] = { ...c.dataValues, replies: [] }; });
  comments.forEach((c) => {
    if (c.parent_id && map[c.parent_id]) {
      map[c.parent_id].replies.push(map[c.id]);
    } else {
      roots.push(map[c.id]);
    }
  });

  return roots;
}
