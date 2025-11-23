import { Request, Response } from 'express';
import { getIO } from '../utils/websocket';

// Fungsi testing untuk broadcast thread baru ke semua user
export const testBroadcastNewThread = async (req: Request, res: Response) => {
  try {
    const { content, userId } = req.body;
    
    // Validasi input
    if (!content || !userId) {
      return res.status(400).json({
        code: 400,
        status: "error",
        message: "Content and userId are required for testing"
      });
    }

    // Simulasikan pembuatan thread baru
    const mockThread = {
      id: `test-${Date.now()}`,
      content: content,
      image: null,
      created_by: userId,
      created_at: new Date(),
      user: {
        id: userId,
        username: "testuser",
        full_name: "Test User",
        photo_profile: null
      },
      _count: {
        likes: 0,
        replies: 0
      },
      likes: [],
      isLiked: false
    };

    // Format data untuk dikirim via WebSocket
    const threadData = {
      id: mockThread.id,
      content: mockThread.content,
      image: mockThread.image,
      user: mockThread.user,
      created_at: mockThread.created_at,
      likes: mockThread._count.likes,
      replies: mockThread._count.replies,
      isLiked: mockThread.isLiked
    };

    // Broadcast ke semua connected clients
    const io = getIO();
    io.emit('new_thread', {
      type: 'NEW_THREAD',
      message: 'New thread created!',
      data: threadData,
      timestamp: new Date().toISOString()
    });

    console.log(`[WebSocket] Broadcast new thread to all users: ${mockThread.id}`);

    res.status(200).json({
      code: 200,
      status: "success",
      message: "Test thread broadcast successfully",
      data: {
        thread: threadData,
        broadcast: {
          sent: true,
          recipients: "all_connected_users",
          event: "new_thread"
        }
      }
    });

  } catch (error) {
    console.error('Error in testBroadcastNewThread:', error);
    res.status(500).json({
      code: 500,
      status: "error",
      message: "Internal server error in test broadcast"
    });
  }
};

// Fungsi untuk mendapatkan jumlah connected users (testing purposes)
// Fungsi untuk mendapatkan jumlah connected users (testing purposes)
export const getConnectedUsers = async (req: Request, res: Response) => {
  try {
    const io = getIO();
    const sockets = await io.fetchSockets();
    const connectedUsers = sockets.length;
    console.log("sockets: ", sockets)
    console.log("connectedUsers: ", connectedUsers)

    res.status(200).json({
      code: 200,
      status: "success",
      message: "Connected users data",
      data: {
        connected_users: connectedUsers,
        socket_count: connectedUsers,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error getting connected users:', error);
    res.status(500).json({
      code: 500,
      status: "error",
      message: "Error getting connected users"
    });
  }
};