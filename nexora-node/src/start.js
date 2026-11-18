import { createServer } from 'node:http';
import app from './server.js';
import { testConnection } from './config/database.js';
import { createSocketServer } from './socket/socketServer.js';
import { startOrderOutboxPublisher } from './services/orderOutboxService.js';

const PORT = process.env.PORT || 5000;
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:3000')
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean);
const httpServer = createServer(app);
const io = createSocketServer(httpServer, allowedOrigins);

const startServer = async () => {
  try {
    const isConnected = await testConnection();
    if (!isConnected) {
      console.error('Cannot connect to database. Exiting...');
      process.exit(1);
    }

    httpServer.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`API URL: http://localhost:${PORT}`);
    });
    startOrderOutboxPublisher(io);
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  io.close(() => process.exit(0));
});

process.on('SIGINT', () => {
  console.log('SIGINT signal received: closing HTTP server');
  io.close(() => process.exit(0));
});

startServer();
