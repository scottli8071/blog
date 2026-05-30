import { Op } from 'sequelize';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs/promises';
import sharp from 'sharp';
import db from '../models/index.js';
import { success, successWithPagination, error, notFound } from '../utils/responseHandler.js';
import { getPaginationResponse } from '../middleware/paginateMiddleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const { Media, Setting } = db;

function getMediaType(mimeType) {
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType.startsWith('video/')) return 'video';
  if (mimeType.startsWith('audio/')) return 'audio';
  return null;
}

async function getSizeLimit(mediaType) {
  const setting = await Setting.findOne({ where: { key: `upload_max_${mediaType}_size` } });
  return setting ? parseInt(setting.value) : 5 * 1024 * 1024;
}

async function getDiskLimit() {
  const setting = await Setting.findOne({ where: { key: 'upload_total_max_gb' } });
  return setting ? parseInt(setting.value) : 5;
}

async function getTotalDiskUsage() {
  const result = await Media.findOne({
    attributes: [[db.sequelize.fn('SUM', db.sequelize.col('file_size')), 'total']],
  });
  return result?.dataValues?.total || 0;
}

// PUBLIC: 媒体列表
export const listMedia = async (req, res, next) => {
  try {
    const { page, limit, offset } = req.pagination;
    const { type, search } = req.query;

    const where = {};
    if (type) where.media_type = type;
    if (search) {
      where[Op.or] = [
        { original_name: { [Op.like]: `%${search}%` } },
        { title: { [Op.like]: `%${search}%` } },
      ];
    }

    const { count, rows } = await Media.findAndCountAll({
      where,
      order: [['created_at', 'DESC']],
      limit,
      offset,
    });

    return successWithPagination(res, rows, getPaginationResponse(count, page, limit));
  } catch (err) {
    next(err);
  }
};

// PUBLIC: 单个媒体
export const getMedia = async (req, res, next) => {
  try {
    const media = await Media.findByPk(req.params.id);
    if (!media) return notFound(res, '媒体不存在');
    return success(res, media);
  } catch (err) {
    next(err);
  }
};

// ADMIN: 上传
export const uploadMedia = async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return error(res, '请选择文件', 400);
    }

    // 磁盘空间检查
    const diskLimitGB = await getDiskLimit();
    const currentUsage = await getTotalDiskUsage();
    const newFilesSize = req.files.reduce((sum, f) => sum + f.size, 0);
    if (currentUsage + newFilesSize > diskLimitGB * 1024 * 1024 * 1024) {
      // 删除已上传的文件
      for (const f of req.files) {
        try { await fs.unlink(f.path); } catch {}
      }
      return error(res, `磁盘空间不足（上限 ${diskLimitGB}GB）`, 400);
    }

    const results = [];
    for (const file of req.files) {
      const mediaType = getMediaType(file.mimetype);
      const sizeLimit = await getSizeLimit(mediaType);

      if (file.size > sizeLimit) {
        try { await fs.unlink(file.path); } catch {}
        return error(res, `文件 ${file.originalname} 超出大小限制（${Math.round(sizeLimit / 1024 / 1024)}MB）`, 400);
      }

      let thumbnailUrl = null;
      if (mediaType === 'image') {
        try {
          const thumbDir = join(__dirname, '..', 'uploads', 'images', 'thumbnails');
          await fs.mkdir(thumbDir, { recursive: true });
          const thumbName = `thumb_${file.filename}`;
          const thumbPath = join(thumbDir, thumbName);
          await sharp(file.path)
            .resize(300, 300, { fit: 'cover' })
            .jpeg({ quality: 80 })
            .toFile(thumbPath);
          thumbnailUrl = `/uploads/images/thumbnails/${thumbName}`;
        } catch {}
      }

      const fileUrl = `/uploads/${mediaType === 'image' ? 'images/original' : mediaType === 'video' ? 'videos' : 'audio'}/${file.filename}`;

      const media = await Media.create({
        original_name: file.originalname,
        file_name: file.filename,
        file_path: file.path,
        file_url: fileUrl,
        thumbnail_url: thumbnailUrl,
        mime_type: file.mimetype,
        file_size: file.size,
        media_type: mediaType,
      });
      results.push(media);
    }

    return success(res, results, `成功上传 ${results.length} 个文件`, 201);
  } catch (err) {
    next(err);
  }
};

// ADMIN: 更新
export const updateMedia = async (req, res, next) => {
  try {
    const media = await Media.findByPk(req.params.id);
    if (!media) return notFound(res, '媒体不存在');

    const { title, description } = req.body;
    await media.update({ title, description });
    return success(res, media, '更新成功');
  } catch (err) {
    next(err);
  }
};

// ADMIN: 删除
export const deleteMedia = async (req, res, next) => {
  try {
    const media = await Media.findByPk(req.params.id);
    if (!media) return notFound(res, '媒体不存在');

    // 删除物理文件
    try { await fs.unlink(media.file_path); } catch {}
    if (media.thumbnail_url) {
      const thumbPath = join(__dirname, '..', media.thumbnail_url);
      try { await fs.unlink(thumbPath); } catch {}
    }

    await media.destroy();
    return success(res, null, '媒体已删除');
  } catch (err) {
    next(err);
  }
};
