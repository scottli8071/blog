import slugify from 'slugify';
import { Op } from 'sequelize';
import db from '../models/index.js';
import { success, successWithPagination, error, notFound } from '../utils/responseHandler.js';
import { getPaginationResponse } from '../middleware/paginateMiddleware.js';

const { Post, Category, Tag, PostTag } = db;

// PUBLIC: 文章列表
export const listPosts = async (req, res, next) => {
  try {
    const { page, limit, offset } = req.pagination;
    const { category, tag, search, sort } = req.query;

    const where = { status: 'published' };
    const include = [
      { model: Category, as: 'category', attributes: ['id', 'name', 'slug'] },
      { model: Tag, as: 'tags', attributes: ['id', 'name', 'slug'], through: { attributes: [] } },
    ];

    if (category) {
      where['$category.slug$'] = category;
    }
    if (tag) {
      where['$tags.slug$'] = tag;
    }
    if (search) {
      where[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { content: { [Op.like]: `%${search}%` } },
      ];
    }

    const order = sort === 'oldest'
      ? [['published_at', 'ASC']]
      : [['published_at', 'DESC']];

    const { count, rows } = await Post.findAndCountAll({
      where,
      include,
      order,
      limit,
      offset,
      distinct: true,
    });

    return successWithPagination(res, rows, getPaginationResponse(count, page, limit));
  } catch (err) {
    next(err);
  }
};

// PUBLIC: 文章详情
export const getPost = async (req, res, next) => {
  try {
    const post = await Post.findOne({
      where: { slug: req.params.slug },
      include: [
        { model: Category, as: 'category', attributes: ['id', 'name', 'slug'] },
        { model: Tag, as: 'tags', attributes: ['id', 'name', 'slug'], through: { attributes: [] } },
      ],
    });

    if (!post) return notFound(res, '文章不存在');

    // 浏览量 +1
    await post.increment('view_count');

    return success(res, post);
  } catch (err) {
    next(err);
  }
};

// ADMIN: 创建文章
export const createPost = async (req, res, next) => {
  try {
    const { title, content, excerpt, category_id, tag_ids, status, cover_image_url, is_featured } = req.body;

    if (!title || !content) {
      return error(res, '标题和内容不能为空', 400);
    }

    let slug = slugify(title, { lower: true, strict: true, locale: 'zh' });
    // 确保 slug 唯一
    const existing = await Post.findOne({ where: { slug } });
    if (existing) {
      slug = `${slug}-${Date.now()}`;
    }

    const post = await Post.create({
      title,
      slug,
      content,
      excerpt,
      category_id: category_id || null,
      cover_image_url,
      status: status || 'draft',
      is_featured: is_featured || false,
      published_at: status === 'published' ? new Date() : null,
    });

    if (tag_ids && tag_ids.length > 0) {
      await post.setTags(tag_ids);
    }

    // 重新查询以包含关联
    const result = await Post.findByPk(post.id, {
      include: [
        { model: Category, as: 'category', attributes: ['id', 'name', 'slug'] },
        { model: Tag, as: 'tags', attributes: ['id', 'name', 'slug'], through: { attributes: [] } },
      ],
    });

    return success(res, result, '文章创建成功', 201);
  } catch (err) {
    next(err);
  }
};

// ADMIN: 更新文章
export const updatePost = async (req, res, next) => {
  try {
    const post = await Post.findByPk(req.params.id);
    if (!post) return notFound(res, '文章不存在');

    const { title, content, excerpt, category_id, tag_ids, status, cover_image_url, is_featured } = req.body;

    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (content !== undefined) updateData.content = content;
    if (excerpt !== undefined) updateData.excerpt = excerpt;
    if (category_id !== undefined) updateData.category_id = category_id;
    if (cover_image_url !== undefined) updateData.cover_image_url = cover_image_url;
    if (is_featured !== undefined) updateData.is_featured = is_featured;
    if (status !== undefined) {
      updateData.status = status;
      if (status === 'published' && !post.published_at) {
        updateData.published_at = new Date();
      }
    }

    await post.update(updateData);

    if (tag_ids !== undefined) {
      await post.setTags(tag_ids);
    }

    const result = await Post.findByPk(post.id, {
      include: [
        { model: Category, as: 'category', attributes: ['id', 'name', 'slug'] },
        { model: Tag, as: 'tags', attributes: ['id', 'name', 'slug'], through: { attributes: [] } },
      ],
    });

    return success(res, result, '文章更新成功');
  } catch (err) {
    next(err);
  }
};

// ADMIN: 删除文章
export const deletePost = async (req, res, next) => {
  try {
    const post = await Post.findByPk(req.params.id);
    if (!post) return notFound(res, '文章不存在');

    await post.destroy();
    return success(res, null, '文章已删除');
  } catch (err) {
    next(err);
  }
};

// ADMIN: 获取所有文章（含草稿）
export const listAllPosts = async (req, res, next) => {
  try {
    const { page, limit, offset } = req.pagination;
    const { status, search } = req.query;

    const where = {};
    if (status) where.status = status;
    if (search) {
      where[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
      ];
    }

    const include = [
      { model: Category, as: 'category', attributes: ['id', 'name', 'slug'] },
    ];

    const { count, rows } = await Post.findAndCountAll({
      where,
      include,
      order: [['created_at', 'DESC']],
      limit,
      offset,
      distinct: true,
    });

    return successWithPagination(res, rows, getPaginationResponse(count, page, limit));
  } catch (err) {
    next(err);
  }
};

// PUBLIC: 推荐文章
export const listFeaturedPosts = async (req, res, next) => {
  try {
    const posts = await Post.findAll({
      where: { status: 'published', is_featured: true },
      order: [['published_at', 'DESC']],
      limit: 5,
      include: [
        { model: Category, as: 'category', attributes: ['id', 'name', 'slug'] },
      ],
    });
    return success(res, posts);
  } catch (err) {
    next(err);
  }
};
