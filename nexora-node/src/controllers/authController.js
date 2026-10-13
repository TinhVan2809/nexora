import AuthService from '../services/authService.js';
import { successResponse, errorResponse } from '../utils/responseUtils.js';

/**
 * Auth Controller - Xử lý HTTP requests/responses
 */
class AuthController {
  /**
   * @route   POST /api/auth/register
   * @desc    Đăng ký user mới
   * @access  Public
   */
  static async register(req, res, next) {
    try {
      const { full_name, email, password, phone } = req.body;

      // Gọi service để xử lý business logic
      const result = await AuthService.register({ full_name, email, password, phone });

      // Set cookies với tokens
      AuthController.setAuthCookies(res, result.accessToken, result.refreshToken);

      return successResponse(res, 201, 'Đăng ký thành công', {
        user: result.user,
        accessToken: result.accessToken,
        refreshToken: result.refreshToken
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @route   POST /api/auth/login
   * @desc    Đăng nhập
   * @access  Public
   */
  static async login(req, res, next) {
    try {
      const { email, password } = req.body;

      // Gọi service để xử lý business logic
      const result = await AuthService.login(email, password);

      // Set cookies với tokens
      AuthController.setAuthCookies(res, result.accessToken, result.refreshToken);

      return successResponse(res, 200, 'Đăng nhập thành công', {
        user: result.user,
        accessToken: result.accessToken,
        refreshToken: result.refreshToken
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @route   POST /api/auth/logout
   * @desc    Đăng xuất
   * @access  Private
   */
  static async logout(req, res, next) {
    try {
      const userId = req.user.id;

      // Gọi service để xóa refresh token
      await AuthService.logout(userId);

      // Xóa cookies
      AuthController.clearAuthCookies(res);

      return successResponse(res, 200, 'Đăng xuất thành công');
    } catch (error) {
      next(error);
    }
  }

  /**
   * @route   POST /api/auth/refresh
   * @desc    Refresh access token
   * @access  Public (cần refresh token)
   */
  static async refreshToken(req, res, next) {
    try {
      // Lấy refresh token từ cookie hoặc body
      const refreshToken = req.cookies?.refreshToken || req.body.refreshToken;

      // Gọi service để tạo tokens mới
      const result = await AuthService.refreshAccessToken(refreshToken);

      // Set cookies với tokens mới
      AuthController.setAuthCookies(res, result.accessToken, result.refreshToken);

      return successResponse(res, 200, 'Refresh token thành công', {
        accessToken: result.accessToken,
        refreshToken: result.refreshToken
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @route   GET /api/auth/me
   * @desc    Lấy thông tin user hiện tại
   * @access  Private
   */
  static async getCurrentUser(req, res, next) {
    try {
      const userId = req.user.id;

      const user = await AuthService.getCurrentUser(userId);

      return successResponse(res, 200, 'Lấy thông tin user thành công', { user });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Helper: Set auth cookies
   * @private
   */
  static setAuthCookies(res, accessToken, refreshToken) {
    const isProduction = process.env.NODE_ENV === 'production';

    // Cookie options cho access token (15 phút)
    const accessTokenOptions = {
      httpOnly: true,
      secure: isProduction, // Chỉ bật HTTPS khi production
      sameSite: 'lax',
      maxAge: 15 * 60 * 1000 // 15 phút
    };

    // Cookie options cho refresh token (7 ngày)
    const refreshTokenOptions = {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 ngày
    };

    res.cookie('accessToken', accessToken, accessTokenOptions);
    res.cookie('refreshToken', refreshToken, refreshTokenOptions);
  }

  /**
   * Helper: Clear auth cookies
   * @private
   */
  static clearAuthCookies(res) {
    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');
  }
}

export default AuthController;
