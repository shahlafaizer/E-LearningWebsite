import dotenv from 'dotenv'
import connectDB from '../config/db.js'
import Course from '../models/Course.js'
import Enrollment from '../models/Enrollment.js'
import User from '../models/User.js'
import courses from '../data/courses.js'

dotenv.config()

async function seed() {
  await connectDB()
  await Promise.all([Enrollment.deleteMany(), Course.deleteMany(), User.deleteMany()])

  const admin = await User.create({ name: 'LearnHub Admin', email: 'admin@learnhub.com', password: 'Admin@123', phone: '+94 77 100 2000', role: 'admin' })
  const instructor = await User.create({ name: 'Course Instructor', email: 'instructor@learnhub.com', password: 'Instructor@123', phone: '+94 77 200 3000', role: 'instructor' })
  const student = await User.create({ name: 'Demo Student', email: 'student@learnhub.com', password: 'Student@123', phone: '+94 77 300 4000', role: 'student' })

  await Course.insertMany(courses.map((course) => ({ ...course, instructor: instructor._id, instructorName: instructor.name })))

  console.log('LearnHub database seeded successfully')
  console.log('Admin: admin@learnhub.com / Admin@123')
  console.log('Instructor: instructor@learnhub.com / Instructor@123')
  console.log('Student: student@learnhub.com / Student@123')
  process.exit(0)
}

seed().catch((error) => {
  console.error(error)
  process.exit(1)
})
