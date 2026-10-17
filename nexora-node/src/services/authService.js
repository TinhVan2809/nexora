import { randomBytes } from 'node:crypto';
import UserModel from '../models/userModel.js';
import { hashPassword, comparePassword } from '../utils/hashUtils.js';
import {
  generateAccessToken,
  generateRefreshToken,
  generateTokenPair,
  hashRefreshToken
} from '../utils/tokenUtils.js';

const dummyPasswordHashPromise = hashPassword(randomBytes(32).toString('hex'));

/**
 * Auth Service - Business logic cho authentication
 */
class AuthService {
  /**
   * Đăng ký user mới
   * @param {object} userData - { full_name, email, password, phone }
   * @returns {Promise<object>} User info và tokens
   */
  static async register(userData) {
    const { full_name, email, password, phone } = userData;

    // Kiểm tra email đã tồn tại
    const existingEmail = await UserModel.findByEmail(email);
    if (existingEmail) {
      throw { statusCode: 409, message: 'Email đã được sử dụng' };
    }

    // Kiểm tra phone đã tồn tại (nếu có)
    if (phone) {
      const existingPhone = await UserModel.findByPhone(phone);
      if (existingPhone) {
        throw { statusCode: 409, message: 'Số điện thoại đã được sử dụng' };
      }
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Tạo user mới
    const userId = await UserModel.create({
      full_name,
      email,
      password_hash: hashedPassword,
      phone,
      role: 'customer'
    });

    // Lấy thông tin user vừa tạo
    const newUser = await UserModel.findById(userId);

    // Tạo tokens
    const tokens = generateTokenPair(newUser);
    await UserModel.createRefreshToken(
      newUser.id,
      tokens.refreshTokenHash,
      newUser.token_version,
      tokens.refreshTokenExpiresAt
    );

    return {
      user: {
        id: newUser.id,
        full_name: newUser.full_name,
        email: newUser.email,
        phone: newUser.phone,
        role: newUser.role,
        created_at: newUser.created_at
      },
      ...tokens
    };
  }

  /**
   * Đăng nhập
   * @param {string} email 
   * @param {string} password 
   * @returns {Promise<object>} User info và tokens
   */
  static async login(email, password) {
    // Tìm user theo email
    const user = await UserModel.findByEmail(email);
    const passwordHash = user
      ? user.password_hash
      : await dummyPasswordHashPromise;
    const isPasswordValid = await comparePassword(password, passwordHash);
    if (!user || user.status !== 'active' || !isPasswordValid) {
      throw { statusCode: 401, message: 'Email hoặc mật khẩu không đúng' };
    }

    const tokens = generateTokenPair(user);
    await UserModel.createRefreshToken(
      user.id,
      tokens.refreshTokenHash,
      user.token_version,
      tokens.refreshTokenExpiresAt
    );

    return {
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        created_at: user.created_at
      },
      ...tokens
    };
  }

  /**
   * Đăng xuất (stateless - chỉ xóa cookie ở client)
   * @param {number} userId 
   */
  static async logout(userId, refreshToken) {
    if (refreshToken) {
      await UserModel.revokeRefreshTokens(userId, hashRefreshToken(refreshToken));
    }
  }

  /**
   * Refresh access token (verify và tạo token mới)
   * @param {string} refreshToken 
   * @returns {Promise<object>} New tokens
   */
  static async refreshAccessToken(refreshToken) {
    if (!refreshToken) {
      throw { statusCode: 401, message: 'Refresh token không tồn tại' };
    }

    const replacement = generateRefreshToken();
    const user = await UserModel.rotateRefreshToken(
      hashRefreshToken(refreshToken),
      replacement.refreshTokenHash,
      replacement.refreshTokenExpiresAt
    );
    if (!user) {
      throw { statusCode: 401, message: 'Phiên không còn hiệu lực. Vui lòng đăng nhập lại.' };
    }

    return {
      accessToken: generateAccessToken(user),
      refreshToken: replacement.refreshToken
    };
  }

  /**
   * Lấy thông tin user hiện tại
   * @param {number} userId 
   * @returns {Promise<object>} User info
   */
  static async getCurrentUser(userId) {
    const user = await UserModel.findById(userId);
    if (!user) {
      throw { statusCode: 404, message: 'User không tồn tại' };
    }

    return {
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      status: user.status,
      email_verified_at: user.email_verified_at,
      created_at: user.created_at
    };
  }
}

export default AuthService;
