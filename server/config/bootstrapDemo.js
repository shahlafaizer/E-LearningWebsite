import Course from '../models/Course.js'
import User from '../models/User.js'
import courses from '../data/courses.js'

const demoAccounts = [
  { name: 'LearnHub Admin', email: 'admin@learnhub.com', password: 'Admin@123', phone: '+94 77 100 2000', role: 'admin' },
  { name: 'Course Instructor', email: 'instructor@learnhub.com', password: 'Instructor@123', phone: '+94 77 200 3000', role: 'instructor' },
  { name: 'Demo Student', email: 'student@learnhub.com', password: 'Student@123', phone: '+94 77 300 4000', role: 'student' },
]

async function ensureAccount(account) {
  const existing = await User.findOne({ email: account.email })
  if (!existing) return User.create(account)

  let changed = false
  if (existing.name !== account.name) {
    existing.name = account.name
    changed = true
  }
  if (existing.role !== account.role) {
    existing.role = account.role
    changed = true
  }
  if (existing.status !== 'Active') {
    existing.status = 'Active'
    changed = true
  }
  if (existing.phone !== account.phone) {
    existing.phone = account.phone
    changed = true
  }
  if (!(await existing.matchPassword(account.password))) {
    existing.password = account.password
    changed = true
  }

  return changed ? existing.save() : existing
}

export async function bootstrapDemoData() {
  if (process.env.DEMO_BOOTSTRAP === 'false') return

  const [admin, instructor, student] = await Promise.all(demoAccounts.map(ensureAccount))

  for (const course of courses) {
    const existing = await Course.findOne({ slug: course.slug })
    if (existing) {
      const { enrolledCount, ...courseSync } = course
      Object.assign(existing, {
        ...courseSync,
        instructor: instructor._id,
        instructorName: instructor.name,
        published: true,
      })
      await existing.save()
    } else {
      await Course.create({
        ...course,
        instructor: instructor._id,
        instructorName: instructor.name,
      })
    }
  }

  await Course.updateMany(
    { $or: [{ instructor: { $exists: false } }, { instructor: null }] },
    { instructor: instructor._id, instructorName: instructor.name },
  )

  console.log('Demo accounts ready:')
  console.log('Student: student@learnhub.com / Student@123')
  console.log('Instructor: instructor@learnhub.com / Instructor@123')
  console.log('Admin: admin@learnhub.com / Admin@123')
}
