import { verifyToken } from '../utils/tokenUtils.js';
import { errorResponse } from '../utils/responseUtils.js';
import UserModel from '../models/userModel.js';

const loadActiveSession = async decoded => {
  if (
    !decoded ||
    typeof decoded !== 'object' ||
    typeof decoded.sub !== 'string' ||
    !Number.isInteger(decoded.tv) ||
    !['customer', 'admin'].includes(decoded.role)
  ) {
    return null;
  }

  const user = await UserModel.findById(decoded.sub);
  if (
    !user ||
    user.status !== 'active' ||
    user.role !== decoded.role ||
    Number(user.token_version) !== decoded.tv
  ) {
    return null;
  }

  return user;
};

const getAccessToken = req => {
  const cookieToken = req.cookies?.accessToken;
  if (cookieToken) {
    return cookieToken;
  }

  const authorization = req.headers.authorization;
  return authorization?.startsWith('Bearer ')
    ? authorization.slice(7)
    : null;
};

export const authenticate = async (req, res, next) => {
  const token = getAccessToken(req);
  if (!token) {
    return errorResponse(res, 401, 'Vui lòng đăng nhập');
  }

  const verification = verifyToken(token);
  if (!verification.valid) {
    return errorResponse(res, 401, 'Phiên không còn hiệu lực. Vui lòng đăng nhập lại.');
  }

  try {
    const user = await loadActiveSession(verification.decoded);
    if (!user) {
      return errorResponse(res, 401, 'Phiên không còn hiệu lực. Vui lòng đăng nhập lại.');
    }

    req.auth = verification.decoded;
    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
};

export const requireRole = (...roles) => async (req, res, next) => {
  if (!req.auth?.sub) {
    return errorResponse(res, 401, 'Vui lòng đăng nhập');
  }

  try {
    const user = await loadActiveSession(req.auth);
    if (!user) {
      return errorResponse(res, 401, 'Phiên không còn hiệu lực. Vui lòng đăng nhập lại.');
    }
    if (!roles.includes(user.role)) {
      return errorResponse(res, 403, 'Bạn không có quyền truy cập');
    }

    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
};

export const authorizeAdmin = requireRole('admin');

export const optionalAuthenticate = async (req, res, next) => {
  const token = getAccessToken(req);
  if (!token) {
    return next();
  }

  const verification = verifyToken(token);
  if (!verification.valid) {
    return next();
  }

  try {
    const user = await loadActiveSession(verification.decoded);
    if (user) {
      req.auth = verification.decoded;
      req.user = user;
    }
    return next();
  } catch (error) {
    return next(error);
  }
};
