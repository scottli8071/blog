import sequelize from '../config/database.js';

import Admin from './Admin.js';
import Setting from './Setting.js';
import Category from './Category.js';
import Tag from './Tag.js';
import Post from './Post.js';
import PostTag from './PostTag.js';
import Media from './Media.js';
import Comment from './Comment.js';

// 关联关系
Category.hasMany(Category, { as: 'children', foreignKey: 'parent_id' });
Category.belongsTo(Category, { as: 'parent', foreignKey: 'parent_id' });

Category.hasMany(Post, { foreignKey: 'category_id' });
Post.belongsTo(Category, { foreignKey: 'category_id', as: 'category' });

Post.belongsToMany(Tag, { through: PostTag, as: 'tags', foreignKey: 'post_id' });
Tag.belongsToMany(Post, { through: PostTag, as: 'posts', foreignKey: 'tag_id' });

Post.hasMany(Comment, { foreignKey: 'post_id', as: 'comments' });
Comment.belongsTo(Post, { foreignKey: 'post_id', as: 'post' });
Comment.hasMany(Comment, { as: 'replies', foreignKey: 'parent_id' });
Comment.belongsTo(Comment, { as: 'parent', foreignKey: 'parent_id' });

const db = {
  sequelize,
  Sequelize: sequelize.Sequelize,
  Admin,
  Setting,
  Category,
  Tag,
  Post,
  PostTag,
  Media,
  Comment,
};

export default db;
