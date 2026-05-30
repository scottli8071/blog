import slugify from 'slugify';
import db from '../models/index.js';
import { success, error, notFound } from '../utils/responseHandler.js';

const { Tag, Post } = db;

export const listTags = async (req, res, next) => {
  try {
    const tags = await Tag.findAll({
      attributes: {
        include: [
          [db.sequelize.fn('COUNT', db.sequelize.col('posts.id')), 'post_count'],
        ],
      },
      include: [{ model: Post, as: 'posts', attributes: [], through: { attributes: [] } }],
      group: ['Tag.id'],
      order: [['name', 'ASC']],
    });
    return success(res, tags);
  } catch (err) {
    next(err);
  }
};

export const createTag = async (req, res, next) => {
  try {
    const { name } = req.body;
    if (!name) return error(res, '标签名称不能为空', 400);

    const slug = slugify(name, { lower: true, strict: true, locale: 'zh' });

    const tag = await Tag.create({ name, slug });
    return success(res, tag, '标签创建成功', 201);
  } catch (err) {
    next(err);
  }
};

export const deleteTag = async (req, res, next) => {
  try {
    const tag = await Tag.findByPk(req.params.id);
    if (!tag) return notFound(res, '标签不存在');

    await tag.destroy();
    return success(res, null, '标签已删除');
  } catch (err) {
    next(err);
  }
};
