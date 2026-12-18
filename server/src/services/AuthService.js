const { User } = require('../models');
const { ConflictError, UnauthorizedError, AppError } = require('../utils/errors');
const { hashPassword, comparePassword } = require('../utils/password');
const { generateTokens, verifyRefreshToken } = require('../utils/token');

class AuthService {
  static async register({ username, email, password, nickname }) {
    const existingUser = await User.findOne({ where: { username } });
    if (existingUser) {
      throw new ConflictError('用户名已存在');
    }

    const existingEmail = await User.findOne({ where: { email } });
    if (existingEmail) {
      throw new ConflictError('邮箱已被注册');
    }

    const passwordHash = await hashPassword(password);

    const user = await User.create({
      username,
      email,
      password_hash: passwordHash,
      nickname: nickname || username,
    });

    const tokens = generateTokens(user.user_id, user.user_role);

    return {
      user: filterUserInfo(user),
      ...tokens,
    };
  }

  static async login({ username, password }) {
    const user = await User.findOne({ where: { username } });
    if (!user) {
      throw new UnauthorizedError('用户名或密码错误');
    }

    if (user.status !== 1) {
      throw new AppError(40301, '账号已被禁用');
    }

    const isValid = await comparePassword(password, user.password_hash);
    if (!isValid) {
      throw new UnauthorizedError('用户名或密码错误');
    }

    const tokens = generateTokens(user.user_id, user.user_role);

    return {
      user: filterUserInfo(user),
      ...tokens,
    };
  }

  static async refreshToken(refreshToken) {
    try {
      const decoded = verifyRefreshToken(refreshToken);
      const user = await User.findByPk(decoded.userId);

      if (!user || user.status !== 1) {
        throw new UnauthorizedError('用户不存在或已禁用');
      }

      return generateTokens(user.user_id, user.user_role);
    } catch (error) {
      throw new UnauthorizedError('Token无效或已过期');
    }
  }
}

function filterUserInfo(user) {
  const { password_hash, ...rest } = user.toJSON();
  return rest;
}

module.exports = AuthService;
