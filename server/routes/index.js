import { Router } from 'express';
import authRoutes from './authRoutes.js';
import postRoutes from './postRoutes.js';
import categoryRoutes from './categoryRoutes.js';
import tagRoutes from './tagRoutes.js';
import mediaRoutes from './mediaRoutes.js';
import commentRoutes from './commentRoutes.js';
import settingRoutes from './settingRoutes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/posts', postRoutes);
router.use('/categories', categoryRoutes);
router.use('/tags', tagRoutes);
router.use('/media', mediaRoutes);
router.use('/comments', commentRoutes);
router.use('/settings', settingRoutes);

export default router;
