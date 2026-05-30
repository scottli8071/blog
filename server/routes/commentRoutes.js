import { Router } from 'express';
import {
  listPostComments, createComment, listGuestbook, createGuestbook,
  listAllComments, updateCommentStatus, deleteComment,
} from '../controllers/commentController.js';
import { verifyToken } from '../middleware/authMiddleware.js';
import { commentLimiter } from '../middleware/rateLimitMiddleware.js';
import { paginate } from '../middleware/paginateMiddleware.js';

const router = Router();

// 公开
router.get('/posts/:postId', paginate, listPostComments);
router.post('/posts/:postId', commentLimiter, createComment);
router.get('/guestbook', paginate, listGuestbook);
router.post('/guestbook', commentLimiter, createGuestbook);

// 管理员
router.get('/admin/all', verifyToken, paginate, listAllComments);
router.put('/:id/status', verifyToken, updateCommentStatus);
router.delete('/:id', verifyToken, deleteComment);

export default router;
