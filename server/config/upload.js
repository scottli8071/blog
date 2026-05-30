import multer from 'multer';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { v4 as uuidv4 } from 'uuid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm'];
const ALLOWED_AUDIO_TYPES = ['audio/mpeg', 'audio/wav', 'audio/ogg'];

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let subDir;
    if (ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
      subDir = 'images/original';
    } else if (ALLOWED_VIDEO_TYPES.includes(file.mimetype)) {
      subDir = 'videos';
    } else if (ALLOWED_AUDIO_TYPES.includes(file.mimetype)) {
      subDir = 'audio';
    } else {
      return cb(new Error('不支持的文件类型'));
    }
    const uploadDir = join(__dirname, '..', 'uploads', subDir);
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = file.originalname.split('.').pop();
    cb(null, `${uuidv4()}.${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allAllowed = [...ALLOWED_IMAGE_TYPES, ...ALLOWED_VIDEO_TYPES, ...ALLOWED_AUDIO_TYPES];
  if (allAllowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('不支持的文件类型'));
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB max (per file), controller checks type-specific limits
    files: 5,
  },
});

export { ALLOWED_IMAGE_TYPES, ALLOWED_VIDEO_TYPES, ALLOWED_AUDIO_TYPES };
