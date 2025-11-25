import express from 'express'
import { authenticate } from '../middlewares/auth'
import { getFollows, getSuggestionFollowing, toggleFollow } from '../controller/following'


const router = express.Router()

router.post('/follows', authenticate , toggleFollow)
router.get('/follows', authenticate , getFollows)
router.get('/suggested', authenticate , getSuggestionFollowing)

export default router
