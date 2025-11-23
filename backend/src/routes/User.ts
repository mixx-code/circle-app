import express from 'express'
import { handleLogin, handleRegister, getProfile } from '../controller/user'
import { corsMiddleware } from '../middlewares/cors'
import { authenticate } from '../middlewares/auth'


const router = express.Router()

router.post('/register', handleRegister)
router.post('/login', corsMiddleware,  handleLogin)
router.get('/profile', authenticate,  getProfile)

export default router
