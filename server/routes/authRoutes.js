import { Router } from 'express';
import { login, getProfile, updatePassword, updateProfile } from '../controllers/authController.js';
import { verifyToken } from '../middleware/authMiddleware.js';
import { loginLimiter } from '../middleware/rateLimitMiddleware.js';

const router = Router();

router.post('/login', loginLimiter, login);
router.get('/profile', verifyToken, getProfile);
router.put('/password', verifyToken, updatePassword);
router.put('/profile', verifyToken, updateProfile);

export default router;
