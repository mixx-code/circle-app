// app.ts
import express from 'express'
import UserRouter from './routes/User'
import ThreadRouter from './routes/Thread'
import LikeRouter from './routes/Like'
import ReplyRouter from './routes/Reply'
import { corsMiddleware } from './middlewares/cors'
import path from 'path'
import http from 'http';
import { initializeWebSocket } from './utils/websocket';

const app = express()
const PORT = 3000
const server = http.createServer(app);

// Initialize WebSocket - HARUS sebelum routes
initializeWebSocket(server);

// Apply CORS globally before routes
app.use(corsMiddleware)
app.use(express.json())
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use("/api/v1", UserRouter)
app.use("/api/v1", ThreadRouter)
app.use("/api/v1", LikeRouter)
app.use("/api/v1", ReplyRouter)

// ⚠️ PASTIKAN INI: server.listen BUKAN app.listen
server.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`)
    console.log(`🔌 WebSocket server running on ws://localhost:${PORT}`)
})