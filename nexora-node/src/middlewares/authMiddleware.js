import { verifyToken } from '../utils/tokenUtils.js';
import { errorResponse } from '../utils/responseUtils.js';
import UserModel from '../models/userModel.js';

/**
 * Middleware xác thực JWT token từ cookie hoặc header
 */
export const authenticate = async (req, res, next) => {
  try {
    // Lấy token từ cookie (ưu tiên) hoặc từ Authorization header
    let token = req.cookies?.accessToken;
    
    if (!token) {
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.substring(7);
      }
    }

    if (!token) {
      return errorResponse(res, 401, 'Access token không tồn tại. Vui lòng đăng nhập.');
    }

    // Verify token
    const { valid, decoded, error } = verifyToken(token);

    if (!valid) {
      return errorResponse(res, 401, 'Token không hợp lệ hoặc đã hết hạn: ' + error);
    }

    // Kiểm tra user có tồn tại không
    const user = await UserModel.findById(decoded.id);
    if (!user) {
      return errorResponse(res, 401, 'User không tồn tại');
    }
    if (user.status === 'blocked') {
      return errorResponse(res, 403, 'Tài khoản của bạn đã bị khóa');
    }

    // Gắn thông tin user vào request để sử dụng ở các middleware/controller tiếp theo
    req.user = {
      id: user.id,
      email: user.email,
      full_name: user.full_name,
      role: user.role
    };

    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    return errorResponse(res, 500, 'Lỗi xác thực: ' + error.message);
  }
};

/**
 * Middleware chỉ cho phép user có quyền admin tiếp tục.
 */
export const authorizeAdmin = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return errorResponse(res, 403, 'Bạn không có quyền thực hiện thao tác này');
  }

  next();
};

/**
 * Middleware kiểm tra optional authentication (không bắt buộc đăng nhập)
 * Nếu có token hợp lệ thì gắn user vào req, nếu không thì bỏ qua
 */
export const optionalAuthenticate = async (req, res, next) => {
  try {
    let token = req.cookies?.accessToken;
    
    if (!token) {
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.substring(7);
      }
    }

    if (token) {
      const { valid, decoded } = verifyToken(token);
      if (valid) {
        const user = await UserModel.findById(decoded.id);
        if (user && user.status !== 'blocked') {
          req.user = {
            id: user.id,
            email: user.email,
            full_name: user.full_name,
            role: user.role
          };
        }
      }
    }

    next();
  } catch (error) {
    // Không throw error, chỉ log và tiếp tục
    console.error('Optional auth error:', error);
    next();
  }
};
