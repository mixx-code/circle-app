import express from 'express'
import { handleLogin, handleRegister, getProfile, editProfile, searchUsers } from '../controller/user'
import { corsMiddleware } from '../middlewares/cors'
import { authenticate } from '../middlewares/auth'
import { handleMulterEditProfile } from '../middlewares/handle-multer-edit-profile'
import { uploadEditProfileToMinIO } from '../middlewares/minio-uploads-edit-profile'


const router = express.Router()

router.post('/register', handleRegister)
router.post('/login', corsMiddleware,  handleLogin)
router.get('/profile', authenticate,  getProfile)
router.get('/search', authenticate,  searchUsers)
router.put('/edit-profile', authenticate, handleMulterEditProfile, uploadEditProfileToMinIO, editProfile)

export default router
