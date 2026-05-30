import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const PostTag = sequelize.define('PostTag', {
  post_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    references: { model: 'posts', key: 'id' },
  },
  tag_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    references: { model: 'tags', key: 'id' },
  },
}, {
  tableName: 'post_tags',
  timestamps: false,
});

export default PostTag;
