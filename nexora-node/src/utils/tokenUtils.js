import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || 'default_secret_key';
const JWT_ACCESS_EXPIRY = process.env.JWT_ACCESS_EXPIRY || '15m';
const JWT_REFRESH_EXPIRY = process.env.JWT_REFRESH_EXPIRY || '7d';

/**
 * Tạo Access Token (thời gian sống ngắn)
 * @param {object} payload - Data to encode in token
 * @returns {string} JWT token
 */
export const generateAccessToken = (payload) => {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_ACCESS_EXPIRY
  });
};

/**
 * Tạo Refresh Token (thời gian sống dài)
 * @param {object} payload - Data to encode in token
 * @returns {string} JWT token
 */
export const generateRefreshToken = (payload) => {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_REFRESH_EXPIRY
  });
};

/**
 * Verify và decode JWT token
 * @param {string} token - JWT token to verify
 * @returns {object} Decoded payload
 */
export const verifyToken = (token) => {
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    return { valid: true, decoded };
  } catch (error) {
    return { valid: false, error: error.message };
  }
};

/**
 * Tạo cả access và refresh token
 * @param {object} user - User data
 * @returns {object} Object chứa cả 2 tokens
 */
export const generateTokenPair = (user) => {
  const payload = {
    id: user.id,
    email: user.email,
    full_name: user.full_name,
    role: user.role
  };

  return {
    accessToken: generateAccessToken(payload),
    refreshToken: generateRefreshToken(payload)
  };
};
