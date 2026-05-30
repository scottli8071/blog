import slugify from 'slugify';
import db from '../models/index.js';
import { success, error, notFound } from '../utils/responseHandler.js';

const { Category, Post } = db;

export const listCategories = async (req, res, next) => {
  try {
    const categories = await Category.findAll({
      attributes: {
        include: [
          [db.sequelize.fn('COUNT', db.sequelize.col('posts.id')), 'post_count'],
        ],
      },
      include: [{ model: Post, as: 'posts', attributes: [] }],
      group: ['Category.id'],
      order: [['sort_order', 'ASC'], ['name', 'ASC']],
    });
    return success(res, categories);
  } catch (err) {
    next(err);
  }
};

export const getCategory = async (req, res, next) => {
  try {
    const category = await Category.findOne({
      where: { slug: req.params.slug },
    });
    if (!category) return notFound(res, '分类不存在');
    return success(res, category);
  } catch (err) {
    next(err);
  }
};

export const createCategory = async (req, res, next) => {
  try {
    const { name, description, parent_id, sort_order } = req.body;
    if (!name) return error(res, '分类名称不能为空', 400);

    const slug = slugify(name, { lower: true, strict: true, locale: 'zh' });

    const category = await Category.create({
      name,
      slug,
      description,
      parent_id: parent_id || null,
      sort_order: sort_order || 0,
    });

    return success(res, category, '分类创建成功', 201);
  } catch (err) {
    next(err);
  }
};

export const updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) return notFound(res, '分类不存在');

    const { name, description, parent_id, sort_order } = req.body;
    const updateData = {};
    if (name !== undefined) {
      updateData.name = name;
      updateData.slug = slugify(name, { lower: true, strict: true, locale: 'zh' });
    }
    if (description !== undefined) updateData.description = description;
    if (parent_id !== undefined) updateData.parent_id = parent_id;
    if (sort_order !== undefined) updateData.sort_order = sort_order;

    await category.update(updateData);
    return success(res, category, '分类更新成功');
  } catch (err) {
    next(err);
  }
};

export const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) return notFound(res, '分类不存在');

    await category.destroy();
    return success(res, null, '分类已删除');
  } catch (err) {
    next(err);
  }
};
