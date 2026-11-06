import { Server } from 'socket.io';
import { verifyToken } from '../utils/tokenUtils.js';
import UserModel from '../models/userModel.js';

function getCookie(cookieHeader, name) {
  const entry = cookieHeader
    ?.split(';')
    .map(value => value.trim())
    .find(value => value.startsWith(`${name}=`));
  return entry ? decodeURIComponent(entry.slice(name.length + 1)) : null;
}

export function createSocketServer(httpServer, allowedOrigins) {
  const io = new Server(httpServer, {
    cors: {
      origin: allowedOrigins,
      credentials: true
    }
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token
        || getCookie(socket.handshake.headers.cookie, 'accessToken');
      if (!token) return next(new Error('Authentication required'));

      const verification = verifyToken(token);
      const claims = verification.decoded;
      if (!verification.valid || !claims || typeof claims !== 'object') {
        return next(new Error('Invalid session'));
      }

      const user = await UserModel.findById(claims.sub);
      if (
        !user
        || user.status !== 'active'
        || user.role !== claims.role
        || Number(user.token_version) !== claims.tv
      ) {
        return next(new Error('Invalid session'));
      }

      socket.data.user = { id: String(user.id), role: user.role };
      return next();
    } catch (error) {
      return next(error);
    }
  });

  io.on('connection', socket => {
    socket.join(`customer:${socket.data.user.id}`);
    if (socket.data.user.role === 'admin') socket.join('admins');
  });

  return io;
}
