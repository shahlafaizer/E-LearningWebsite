import express from 'express'
import { addLecture, createCourse, deleteCourse, deleteLecture, getCourseById, getCourses, updateCourse } from '../controllers/courseController.js'
import { instructorOrAdmin, protect } from '../middleware/authMiddleware.js'
import { upload } from '../middleware/uploadMiddleware.js'

const router = express.Router()
router.route('/').get(getCourses).post(protect, instructorOrAdmin, upload.single('thumbnail'), createCourse)
router.route('/:id').get(getCourseById).put(protect, instructorOrAdmin, upload.single('thumbnail'), updateCourse).delete(protect, instructorOrAdmin, deleteCourse)
router.post('/:id/lectures', protect, instructorOrAdmin, upload.single('file'), addLecture)
router.delete('/:id/lectures/:lectureId', protect, instructorOrAdmin, deleteLecture)
export default router