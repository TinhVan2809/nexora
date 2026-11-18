import { createServer } from 'node:http';
import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';
import { createSocketServer } from '../src/socket/socketServer.js';
import { startOrderOutboxPublisher } from '../src/services/orderOutboxService.js';

if (!process.env.REDIS_URL) {
  throw new Error('REDIS_URL is required for the Vercel Socket.IO function.');
}

const allowedOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean);
const httpServer = createServer();
const io = createSocketServer(httpServer, allowedOrigins);
const pubClient = createClient({ url: process.env.REDIS_URL });
const subClient = pubClient.duplicate();

pubClient.on('error', error => console.error('Socket.IO Redis publisher error:', error));
subClient.on('error', error => console.error('Socket.IO Redis subscriber error:', error));

await Promise.all([pubClient.connect(), subClient.connect()]);
io.adapter(createAdapter(pubClient, subClient));
startOrderOutboxPublisher(io);

export default httpServer;
