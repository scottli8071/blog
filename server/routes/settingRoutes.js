import { Router } from 'express';
import {
  getPublicSettings, getAllSettings, updateSettings, getDashboardStats,
} from '../controllers/settingController.js';
import { verifyToken } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/public', getPublicSettings);
router.get('/', verifyToken, getAllSettings);
router.put('/', verifyToken, updateSettings);
router.get('/dashboard-stats', verifyToken, getDashboardStats);

export default router;
