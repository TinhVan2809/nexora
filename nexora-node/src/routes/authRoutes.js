import express from 'express';
import AuthController from '../controllers/authController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import {
  registerValidation,
  loginValidation,
  handleValidationErrors,
} from '../middlewares/validationMiddleware.js';
import { authLimiter } from '../middlewares/rateLimitMiddleware.js';

const router = express.Router();

/**
 * @route   POST /api/auth/register
 * @desc    Đăng ký user mới
 * @access  Public
 */
router.post(
  '/register',
  authLimiter,
  registerValidation,
  handleValidationErrors,
  AuthController.register
);

/**
 * @route   POST /api/auth/login
 * @desc    Đăng nhập
 * @access  Public
 */
router.post(
  '/login',
  // authLimiter,
  loginValidation,
  handleValidationErrors,
  AuthController.login
);

/**
 * @route   POST /api/auth/logout
 * @desc    Đăng xuất
 * @access  Private
 */
router.post(
  '/logout',
  authenticate,
  AuthController.logout
);

/**
 * @route   POST /api/auth/refresh
 * @desc    Refresh access token
 * @access  Public (cần refresh token trong cookie)
 */
router.post(
  '/refresh',
  authLimiter,
  AuthController.refreshToken
);

/**
 * @route   GET /api/auth/me
 * @desc    Lấy thông tin user hiện tại
 * @access  Private
 */
router.get(
  '/me',
  authenticate,
  AuthController.getCurrentUser
);

export default router;
