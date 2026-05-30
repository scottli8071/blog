import { Router } from 'express';
import {
  listMedia, getMedia, uploadMedia, updateMedia, deleteMedia,
} from '../controllers/mediaController.js';
import { verifyToken } from '../middleware/authMiddleware.js';
import { upload } from '../config/upload.js';
import { paginate } from '../middleware/paginateMiddleware.js';

const router = Router();

router.get('/', paginate, listMedia);
router.get('/:id', getMedia);
router.post('/upload', verifyToken, upload.array('files', 5), uploadMedia);
router.put('/:id', verifyToken, updateMedia);
router.delete('/:id', verifyToken, deleteMedia);

export default router;
