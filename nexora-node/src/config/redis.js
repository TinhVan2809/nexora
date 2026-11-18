import { createClient } from 'redis';
import dotenv from 'dotenv';

dotenv.config();

const isDev = process.env.NODE_ENV !== 'production';

const redisUrl =
  process.env.REDIS_URL ||
  `redis://${process.env.REDIS_HOST || '127.0.0.1'}:${process.env.REDIS_PORT || 6379}`;

export const redisClient = createClient({
  url: redisUrl,
  disableOfflineQueue: true, // Không xếp hàng lệnh khi Redis mất kết nối để tránh TimeoutError
  socket: {
    reconnectStrategy: (retries) => {
      // Dev: dừng sau 5 lần để tránh spam console khi chưa bật Redis local
      // Production: luôn thử lại với backoff tối đa 5s để tự phục hồi sau mạng chập chờn
      if (isDev && retries > 5) {
        return new Error('Redis connection retry limit reached (dev mode)');
      }
      return Math.min(retries * 500, 5000);
    },
  },
});

redisClient.on('connect', () => {
  console.log('✓ Redis connected successfully');
});

redisClient.on('ready', () => {
  console.log('✓ Redis ready');
});

redisClient.on('reconnecting', () => {
  console.warn('Redis reconnecting...');
});

redisClient.on('error', (err) => {
  console.warn('✗ Redis client error:', err.message);
});

// Avoid retrying a non-existent localhost Redis service in production serverless functions.
if (process.env.REDIS_URL || process.env.REDIS_HOST || isDev) {
  (async () => {
    try {
      await redisClient.connect();
    } catch (err) {
      console.warn('Could not connect to Redis server:', err.message);
      console.warn('Rate limiter will fallback to MemoryStore.');
    }
  })();
} else {
  console.warn('REDIS_URL is not configured; rate limits use per-instance memory storage.');
}
