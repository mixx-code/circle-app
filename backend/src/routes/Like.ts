import express from 'express'
import { authenticate } from '../middlewares/auth'
import { toggleLikeThread } from '../controller/like'


const router = express.Router()

router.post('/like', authenticate , toggleLikeThread)

export default router
