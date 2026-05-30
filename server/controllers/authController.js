import bcrypt from 'bcryptjs';
import db from '../models/index.js';
import { generateToken } from '../middleware/authMiddleware.js';
import { success, error, unauthorized } from '../utils/responseHandler.js';

const { Admin } = db;

export const login = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return error(res, '请输入用户名和密码', 400);
    }

    const admin = await Admin.findOne({ where: { username } });
    if (!admin) {
      return unauthorized(res, '用户名或密码错误');
    }

    const isPasswordValid = await bcrypt.compare(password, admin.password_hash);
    if (!isPasswordValid) {
      return unauthorized(res, '用户名或密码错误');
    }

    // 更新最后登录时间
    await admin.update({ last_login_at: new Date() });

    const token = generateToken({
      id: admin.id,
      username: admin.username,
    });

    return success(res, {
      token,
      admin: {
        id: admin.id,
        username: admin.username,
        avatar_url: admin.avatar_url,
      },
    }, '登录成功');
  } catch (err) {
    next(err);
  }
};

export const getProfile = async (req, res, next) => {
  try {
    const admin = await Admin.findByPk(req.admin.id, {
      attributes: ['id', 'username', 'avatar_url', 'last_login_at', 'created_at'],
    });

    if (!admin) {
      return error(res, '管理员账号不存在', 404);
    }

    return success(res, admin);
  } catch (err) {
    next(err);
  }
};

export const updatePassword = async (req, res, next) => {
  try {
    const { old_password, new_password } = req.body;

    if (!old_password || !new_password) {
      return error(res, '请输入旧密码和新密码', 400);
    }

    if (new_password.length < 6) {
      return error(res, '新密码长度至少6位', 400);
    }

    const admin = await Admin.findByPk(req.admin.id);
    const isPasswordValid = await bcrypt.compare(old_password, admin.password_hash);
    if (!isPasswordValid) {
      return error(res, '旧密码不正确', 400);
    }

    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS) || 12;
    const passwordHash = await bcrypt.hash(new_password, saltRounds);
    await admin.update({ password_hash: passwordHash });

    return success(res, null, '密码修改成功');
  } catch (err) {
    next(err);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const { avatar_url } = req.body;
    const admin = await Admin.findByPk(req.admin.id);

    if (avatar_url !== undefined) {
      await admin.update({ avatar_url });
    }

    return success(res, {
      id: admin.id,
      username: admin.username,
      avatar_url: admin.avatar_url,
    }, '资料更新成功');
  } catch (err) {
    next(err);
  }
};
