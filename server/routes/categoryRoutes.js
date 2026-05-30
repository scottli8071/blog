import { Router } from 'express';
import {
  listCategories, getCategory, createCategory, updateCategory, deleteCategory,
} from '../controllers/categoryController.js';
import { verifyToken } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', listCategories);
router.get('/:slug', getCategory);
router.post('/', verifyToken, createCategory);
router.put('/:id', verifyToken, updateCategory);
router.delete('/:id', verifyToken, deleteCategory);

export default router;
