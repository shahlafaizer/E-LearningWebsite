import express from 'express'
import { deleteUser, getUsers, updateUser } from '../controllers/userController.js'
import { admin, protect } from '../middleware/authMiddleware.js'

const router = express.Router()
router.get('/', protect, admin, getUsers)
router.patch('/:id', protect, admin, updateUser)
router.delete('/:id', protect, admin, deleteUser)
export default router