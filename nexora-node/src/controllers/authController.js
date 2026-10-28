import AuthService from '../services/authService.js';
import { successResponse } from '../utils/responseUtils.js';
import { parseDurationMilliseconds } from '../utils/tokenUtils.js';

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
        user: AuthController.publicUser(result.user)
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
        user: AuthController.publicUser(result.user)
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
      await AuthService.logout(userId, req.cookies?.refreshToken);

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
      // Refresh tokens are only accepted from the HttpOnly cookie.
      const refreshToken = req.cookies?.refreshToken;

      // Gọi service để tạo tokens mới
      const result = await AuthService.refreshAccessToken(refreshToken);

      // Set cookies với tokens mới
      AuthController.setAuthCookies(res, result.accessToken, result.refreshToken);

      return successResponse(res, 200, 'Refresh token thành công');
    } catch (error) {
      if (error.statusCode === 401) {
        AuthController.clearAuthCookies(res);
      }
      next(error);
    }
  }

  static publicUser(user) {
    return {
      id: user.id,
      email: user.email,
      role: user.role
    };
  }

  /**
   * @route   GET /api/auth/me
   * @desc    Lấy thông tin user hiện tại
   * @access  Private
   * @optimization req.user đã được populate bởi authenticate middleware,
   *               không cần query DB thêm lần nữa.
   */
  static getCurrentUser(req, res) {
    const { id, full_name, email, phone, role, email_verified_at } = req.user;
    return successResponse(res, 200, 'Lấy thông tin user thành công', {
      user: { id, full_name, email, phone, role, email_verified_at }
    });
  }

  /**
   * Helper: Set auth cookies
   * @private
   */
  static setAuthCookies(res, accessToken, refreshToken) {
    const isProduction = process.env.NODE_ENV === 'production';
    const cookieDomain = process.env.COOKIE_DOMAIN || undefined;
    const accessTokenMaxAge = parseDurationMilliseconds(
      process.env.JWT_ACCESS_EXPIRY || '15m'
    );
    const refreshTokenMaxAge = parseDurationMilliseconds(
      process.env.JWT_REFRESH_EXPIRY || '7d'
    );

    const accessTokenOptions = {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax',
      maxAge: accessTokenMaxAge,
      path: '/',
      ...(cookieDomain ? { domain: cookieDomain } : {})
    };

    const refreshTokenOptions = {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax',
      maxAge: refreshTokenMaxAge,
      path: '/',
      ...(cookieDomain ? { domain: cookieDomain } : {})
    };

    res.clearCookie('refreshToken', {
      path: '/api/auth',
      ...(cookieDomain ? { domain: cookieDomain } : {})
    });
    res.cookie('accessToken', accessToken, accessTokenOptions);
    res.cookie('refreshToken', refreshToken, refreshTokenOptions);
  }

  /**
   * Helper: Clear auth cookies
   * @private
   */
  static clearAuthCookies(res) {
    const cookieDomain = process.env.COOKIE_DOMAIN || undefined;
    res.clearCookie('accessToken', {
      path: '/',
      ...(cookieDomain ? { domain: cookieDomain } : {})
    });
    res.clearCookie('refreshToken', {
      path: '/',
      ...(cookieDomain ? { domain: cookieDomain } : {})
    });
    res.clearCookie('refreshToken', {
      path: '/api/auth',
      ...(cookieDomain ? { domain: cookieDomain } : {})
    });
  }
}

export default AuthController;
