import { Router } from 'express';
import { listTags, createTag, deleteTag } from '../controllers/tagController.js';
import { verifyToken } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', listTags);
router.post('/', verifyToken, createTag);
router.delete('/:id', verifyToken, deleteTag);

export default router;
