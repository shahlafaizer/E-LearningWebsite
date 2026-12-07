import express from 'express'
import { enrollCourse, getAllEnrollments, getMyEnrollments, updateProgress } from '../controllers/enrollmentController.js'
import { confirmStripeCheckoutSession, createStripeCheckoutSession } from '../controllers/paymentController.js'
import { instructorOrAdmin, protect } from '../middleware/authMiddleware.js'

const router = express.Router()
router.get('/', protect, instructorOrAdmin, getAllEnrollments)
router.get('/my', protect, getMyEnrollments)
router.post('/stripe/session', protect, createStripeCheckoutSession)
router.post('/stripe/confirm', protect, confirmStripeCheckoutSession)
router.post('/:courseId', protect, enrollCourse)
router.patch('/:id/progress', protect, updateProgress)
export default router
