import express from 'express'
import { authenticate } from '../middlewares/auth'
import { handleMulterMiddleware } from '../middlewares/handle-multer'
import { createReply, getRepliesByThread,  } from '../controller/reply'
import { uploadToMinIO } from '../middlewares/minio-upload'


const router = express.Router()

router.post('/reply', authenticate, handleMulterMiddleware, uploadToMinIO ,createReply)
router.get('/reply', authenticate , getRepliesByThread)

export default router
