import { Server as SocketIOServer } from 'socket.io';
import { Server as HttpServer } from 'http';

let io: SocketIOServer;

export const initializeWebSocket = (server: HttpServer) => {
  io = new SocketIOServer(server, {
    cors: {
      origin: ["http://localhost:5173", "http://localhost:3000", "http://192.168.18.21"], // Tambahkan frontend URL
      methods: ["GET", "POST"],
      credentials: true
    }
  });


  io.on('connection', (socket) => {
    console.log('✅ User connected:', socket.id);
    
    socket.on('disconnect', (reason) => {
      console.log('❌ User disconnected:', socket.id, 'Reason:', reason);
    });

    socket.on('error', (error) => {
      console.error('WebSocket error:', error);
    });
  });

  console.log('🚀 WebSocket server initialized');
  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error('Socket.io not initialized!');
  }
  return io;
};