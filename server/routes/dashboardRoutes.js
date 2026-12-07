import express from 'express'
import { getDashboard } from '../controllers/dashboardController.js'
import { instructorOrAdmin, protect } from '../middleware/authMiddleware.js'

const router = express.Router()
router.get('/', protect, instructorOrAdmin, getDashboard)
export default router
