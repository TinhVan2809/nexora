import UserModel from '../models/userModel.js';
import { hashPassword, comparePassword } from '../utils/hashUtils.js';
import { generateTokenPair } from '../utils/tokenUtils.js';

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
    const { accessToken, refreshToken } = generateTokenPair(newUser);

    return {
      user: {
        id: newUser.id,
        full_name: newUser.full_name,
        email: newUser.email,
        phone: newUser.phone,
        role: newUser.role,
        created_at: newUser.created_at
      },
      accessToken,
      refreshToken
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
    if (!user) {
      throw { statusCode: 401, message: 'Email hoặc password không đúng' };
    }

    // Kiểm tra status của user
    if (user.status === 'blocked') {
      throw { statusCode: 403, message: 'Tài khoản của bạn đã bị khóa. Vui lòng liên hệ admin.' };
    }

    // Kiểm tra password
    const isPasswordValid = await comparePassword(password, user.password_hash);
    if (!isPasswordValid) {
      throw { statusCode: 401, message: 'Email hoặc password không đúng' };
    }

    // Tạo tokens
    const { accessToken, refreshToken } = generateTokenPair(user);

    return {
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        created_at: user.created_at
      },
      accessToken,
      refreshToken
    };
  }

  /**
   * Đăng xuất (stateless - chỉ xóa cookie ở client)
   * @param {number} userId 
   */
  static async logout(userId) {
    // Với stateless JWT, việc logout chỉ cần xóa token ở client
    // Có thể thêm blacklist token nếu cần trong tương lai
    return true;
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

    // Verify refresh token
    const { verifyToken } = await import('../utils/tokenUtils.js');
    const { valid, decoded } = verifyToken(refreshToken);

    if (!valid) {
      throw { statusCode: 401, message: 'Refresh token không hợp lệ hoặc đã hết hạn' };
    }

    // Lấy thông tin user từ database
    const user = await UserModel.findById(decoded.id);
    if (!user) {
      throw { statusCode: 401, message: 'User không tồn tại' };
    }

    if (user.status === 'blocked') {
      throw { statusCode: 403, message: 'Tài khoản của bạn đã bị khóa' };
    }

    // Tạo tokens mới
    const { accessToken, refreshToken: newRefreshToken } = generateTokenPair(user);

    return {
      accessToken,
      refreshToken: newRefreshToken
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
