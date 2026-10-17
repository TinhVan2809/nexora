import { createHash, randomBytes } from 'node:crypto';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const JWT_ACCESS_EXPIRY = process.env.JWT_ACCESS_EXPIRY || '15m';
const JWT_REFRESH_EXPIRY = process.env.JWT_REFRESH_EXPIRY || '7d';
const JWT_ISSUER = 'nexora-api';
const JWT_AUDIENCE = 'nexora-web';

const getJwtSecret = () => {
  const secret = process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error('JWT_ACCESS_SECRET must be configured with at least 32 bytes');
  }
  return secret;
};

export const hashRefreshToken = token =>
  createHash('sha256').update(token).digest('hex');

export const generateAccessToken = user => jwt.sign(
    {
      role: user.role,
      tv: Number(user.token_version),
      email: user.email
    },
    getJwtSecret(),
    {
      algorithm: 'HS256',
      subject: String(user.id),
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
      expiresIn: JWT_ACCESS_EXPIRY
    }
  );

export const generateRefreshToken = () => {
  const refreshToken = randomBytes(32).toString('base64url');
  const refreshTokenExpiresAt = new Date(
    Date.now() + parseDurationMilliseconds(JWT_REFRESH_EXPIRY)
  );

  return {
    refreshToken,
    refreshTokenHash: hashRefreshToken(refreshToken),
    refreshTokenExpiresAt
  };
};

export const generateTokenPair = user => ({
  accessToken: generateAccessToken(user),
  ...generateRefreshToken()
});

export const parseDurationMilliseconds = duration => {
  const match = /^(\d+)([smhd])$/.exec(duration);
  if (!match) {
    throw new Error('JWT_REFRESH_EXPIRY must use a duration such as 15m or 7d');
  }

  const multipliers = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 };
  return Number(match[1]) * multipliers[match[2]];
};

export const verifyToken = token => {
  const secret = getJwtSecret();
  try {
    const decoded = jwt.verify(token, secret, {
      algorithms: ['HS256'],
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE
    });
    return { valid: true, decoded };
  } catch (error) {
    return { valid: false, error: error.message };
  }
};
