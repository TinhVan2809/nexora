import { rateLimit, ipKeyGenerator } from 'express-rate-limit';
import { RedisStore } from 'rate-limit-redis';
import { errorResponse } from '../utils/responseUtils.js';
import { redisClient } from '../config/redis.js';

const makeStore = (prefix) =>
    new RedisStore({
        prefix: `rl:${prefix}:`,
        sendCommand: (...args) => redisClient.sendCommand(args),
    });

export const createRateLimiter = ({
    name,
    windowMs = 15 * 60 * 1000,
    limit = 100,
    message = 'Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau.',
    ...options
} = {}) =>
    rateLimit({
        windowMs,
        limit,
        standardHeaders: 'draft-8',
        legacyHeaders: false,
        store: makeStore(name),
        passOnStoreError: true,
        skip: (req) => req.method === 'OPTIONS',
        keyGenerator: (req) =>
            req.user?.id ? `user_${req.user.id}` : ipKeyGenerator(req.ip),
        handler: (req, res, _next, opts) => errorResponse(res, opts.statusCode, message),
        ...options,
    });

export const authLimiter = createRateLimiter({
    name: 'auth',
    limit: 10,
    skipSuccessfulRequests: true,
    message: 'Bạn đã thực hiện quá nhiều thao tác. Vui lòng thử lại sau.',
});

export const apiLimiter = createRateLimiter({
    name: 'api',
    limit: 100,
    message: 'Quá nhiều yêu cầu đến hệ thống. Vui lòng thử lại sau.',
});