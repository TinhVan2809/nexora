import { errorResponse } from '../utils/responseUtils.js';

/**
 * Middleware xử lý 404 - Route không tồn tại
 */
export const notFoundHandler = (req, res, next) => {
  return errorResponse(res, 404, `Route ${req.originalUrl} không tồn tại`);
};

/**
 * Centralized Error Handler - Xử lý tất cả lỗi trong application
 */
export const errorHandler = (err, req, res, next) => {
  // Xử lý các loại lỗi cụ thể
  if (err.name === 'ValidationError') {
    return errorResponse(res, 400, err.message || 'Validation Error', err.errors);
  }

  if (err.name === 'JsonWebTokenError') {
    return errorResponse(res, 401, 'Token không hợp lệ');
  }

  if (err.name === 'TokenExpiredError') {
    return errorResponse(res, 401, 'Token đã hết hạn');
  }

  if (err.code === 'ER_DUP_ENTRY') {
    return errorResponse(res, 409, 'Dữ liệu đã tồn tại (duplicate entry)');
  }

  if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    return errorResponse(res, 400, 'Foreign key constraint failed');
  }

  // Lỗi mặc định
  const statusCode = err.statusCode || 500;
  if (statusCode >= 500) {
    console.error('Error:', err);
  }
  const message = statusCode >= 500
    ? 'Internal Server Error'
    : err.message || 'Request failed';
  const errors = err.publicCode ? { code: err.publicCode } : null;

  return errorResponse(res, statusCode, message, errors);
};
