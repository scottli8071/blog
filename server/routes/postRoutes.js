import { Router } from 'express';
import {
  listPosts, getPost, createPost, updatePost, deletePost, listAllPosts, listFeaturedPosts,
} from '../controllers/postController.js';
import { verifyToken } from '../middleware/authMiddleware.js';
import { paginate } from '../middleware/paginateMiddleware.js';

const router = Router();

// 公开
router.get('/', paginate, listPosts);
router.get('/featured', listFeaturedPosts);
router.get('/:slug', getPost);

// 管理员
router.get('/admin/all', verifyToken, paginate, listAllPosts);
router.post('/', verifyToken, createPost);
router.put('/:id', verifyToken, updatePost);
router.delete('/:id', verifyToken, deletePost);

export default router;
