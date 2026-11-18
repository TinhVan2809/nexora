import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';
import routes from './routes/index.js';
import { notFoundHandler, errorHandler } from './middlewares/errorMiddleware.js';
import { createSocketServer } from './socket/socketServer.js';
import { startOrderOutboxPublisher } from './services/orderOutboxService.js';

dotenv.config();

const app = express();
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:3000')
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean);

app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('Origin is not allowed by CORS'));
  },
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

if (process.env.VERCEL !== '1') {
  app.use(
    '/uploads',
    express.static(fileURLToPath(new URL('../uploads/', import.meta.url)), {
      setHeaders(res) {
        res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
      }
    })
  );
}

if (process.env.NODE_ENV === 'development') {
  app.use((req, _res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
  });
}

if (process.env.VERCEL === '1') {
  app.use(routes);
} else {
  app.use('/api', routes);
}

app.get('/', (_req, res) => {
  res.json({
    success: true,
    message: 'Nexora API Server',
  });
});

app.use(notFoundHandler);
app.use(errorHandler);

const httpServer = createServer(app);
const io = createSocketServer(httpServer, allowedOrigins);
let stopOutboxPublisher;

export function startRealtimePublisher() {
  if (!stopOutboxPublisher) {
    stopOutboxPublisher = startOrderOutboxPublisher(io);
  }
}

if (process.env.VERCEL === '1') {
  let redisAdapterPromise;
  io.use(async (_socket, next) => {
    if (!process.env.REDIS_URL) {
      console.error('REDIS_URL is required for cross-instance Socket.IO notifications.');
      return next();
    }

    try {
      if (!redisAdapterPromise) {
        const pubClient = createClient({ url: process.env.REDIS_URL });
        const subClient = pubClient.duplicate();
        pubClient.on('error', error => console.error('Socket.IO Redis publisher error:', error));
        subClient.on('error', error => console.error('Socket.IO Redis subscriber error:', error));
        redisAdapterPromise = Promise.all([
          pubClient.connect(),
          subClient.connect()
        ]).then(() => io.adapter(createAdapter(pubClient, subClient)));
      }
      await redisAdapterPromise;
      return next();
    } catch (error) {
      redisAdapterPromise = undefined;
      return next(error);
    }
  });
  io.on('connection', startRealtimePublisher);
}

export { app, httpServer, io };
export default httpServer;
