import express from 'express'
import { getThreads, createThread, getThreadById } from '../controller/thread'
import { authenticate } from '../middlewares/auth'
import { handleMulterMiddleware } from '../middlewares/handle-multer'
import { getConnectedUsers, testBroadcastNewThread } from '../controller/threadController'
import { uploadToMinIO } from '../middlewares/minio-upload'


const router = express.Router()

router.get('/threads', authenticate, getThreads)
router.get('/threads/:idThread', authenticate, getThreadById);
router.post('/thread', authenticate, handleMulterMiddleware, uploadToMinIO, createThread)


// Routes untuk testing WebSocket
router.post('/test-broadcast', testBroadcastNewThread);
router.get('/connected-users', getConnectedUsers);

export default router
