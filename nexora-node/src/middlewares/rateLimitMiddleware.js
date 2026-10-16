import { rateLimit, ipKeyGenerator, MemoryStore } from 'express-rate-limit';
import { RedisStore } from 'rate-limit-redis';
import { errorResponse } from '../utils/responseUtils.js';
import { redisClient } from '../config/redis.js';

/**
 * SmartStore - Redis khi sẵn sàng, tự động fallback về MemoryStore khi Redis offline.
 */
class SmartStore {
    constructor(prefix) {
        this.prefix = prefix;
        this.memoryStore = new MemoryStore();

        // RedisStore được tạo lazy trong getStore() sau khi Redis isReady,
        // không tạo ở đây để tránh SCRIPT LOAD chạy khi client chưa kết nối.
        this._redisStore = null;
        this._redisInitialized = false;
    }

    init(options) {
        this.options = options;
        this.memoryStore.init(options);
    }

    /**
     * Trả về RedisStore nếu Redis isReady và đã init xong.
     * Trả về MemoryStore nếu Redis chưa sẵn sàng hoặc init thất bại.
     */
    async getStore() {
        // Dùng isReady: chỉ true khi kết nối ổn định, false khi đang reconnect
        if (!redisClient.isReady) {
            this._redisInitialized = false; // reset để re-init khi Redis phục hồi
            return this.memoryStore;
        }

        if (!this._redisInitialized) {
            try {
                // Lazy: chỉ tạo RedisStore khi Redis đã sẵn sàng
                this._redisStore = new RedisStore({
                    prefix: `rl:${this.prefix}:`,
                    sendCommand: (...args) => redisClient.sendCommand(args),
                });
                await this._redisStore.init(this.options);
                this._redisInitialized = true;
            } catch (err) {
                console.warn(`SmartStore [${this.prefix}]: Redis init failed, using memory. ${err.message}`);
                this._redisStore = null;
                return this.memoryStore;
            }
        }

        return this._redisStore;
    }

    /**
     * Thực thi một thao tác trên store, fallback về MemoryStore nếu Redis ném lỗi.
     * Reset redisInitialized khi gặp lỗi để re-init lần tới khi Redis phục hồi.
     */
    async _run(operation) {
        const store = await this.getStore();
        try {
            return await operation(store);
        } catch (err) {
            if (store === this._redisStore) {
                // Redis chết giữa chừng - reset để re-init lần tới
                console.warn(`SmartStore [${this.prefix}]: Redis error during operation, falling back to memory. ${err.message}`);
                this._redisInitialized = false;
                this._redisStore = null;
                return operation(this.memoryStore);
            }
            throw err;
        }
    }

    increment(key) {
        return this._run((store) => store.increment(key));
    }

    decrement(key) {
        return this._run((store) => store.decrement(key));
    }

    resetKey(key) {
        return this._run((store) => store.resetKey(key));
    }
}

/**
 * Tạo một Rate Limiter linh hoạt với SmartStore.
 */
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
        standardHeaders: 'draft-8', // Trả về header chuẩn 'RateLimit' (IETF draft-8)
        legacyHeaders: false,        // Tắt các header cũ 'X-RateLimit-*'
        store: new SmartStore(name),
        // Nếu store ném lỗi không mong muốn, cho request đi qua thay vì crash
        passOnStoreError: true,
        // Bỏ qua CORS preflight
        skip: (req) => req.method === 'OPTIONS',
        // Key theo user_id nếu đã xác thực, fallback về IP (chuẩn hóa IPv6)
        keyGenerator: (req) =>
            req.user?.id ? `user_${req.user.id}` : ipKeyGenerator(req.ip),
        // Trả về 429 + JSON chuẩn (Retry-After được express-rate-limit tự set trước khi gọi handler)
        handler: (req, res, _next, opts) => errorResponse(res, opts.statusCode, message),
        ...options,
    });

/**
 * Limiter nghiêm ngặt cho login / register (chống brute force)
 * 10 request thất bại / 15 phút (skipSuccessfulRequests: true không đếm request thành công)
 */
export const authLimiter = createRateLimiter({
    name: 'auth',
    limit: 10,
    skipSuccessfulRequests: true,
    message: 'Bạn đã thực hiện quá nhiều thao tác. Vui lòng thử lại sau.',
});

/**
 * Limiter chung cho các API cần bảo vệ
 * 100 request / 15 phút
 */
export const apiLimiter = createRateLimiter({
    name: 'api',
    limit: 100,
    message: 'Quá nhiều yêu cầu đến hệ thống. Vui lòng thử lại sau.',
});