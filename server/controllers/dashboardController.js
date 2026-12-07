import asyncHandler from 'express-async-handler'
import Course from '../models/Course.js'
import Enrollment from '../models/Enrollment.js'
import User from '../models/User.js'

export const getDashboard = asyncHandler(async (req, res) => {
  const courseQuery = req.user.role === 'instructor' ? { instructor: req.user._id } : {}
  const courses = await Course.find(courseQuery).sort({ createdAt: -1 })
  const courseIds = courses.map((course) => course._id)
  const enrollmentQuery = req.user.role === 'instructor' ? { course: { $in: courseIds } } : {}
  const enrollments = await Enrollment.find(enrollmentQuery)
    .populate('course', 'title price category instructorName')
    .populate('user', 'name email role')
    .sort({ createdAt: -1 })
  const learnerIds = enrollments.map((enrollment) => enrollment.user?._id).filter(Boolean)
  const users = req.user.role === 'admin'
    ? await User.find({}).sort({ createdAt: -1 })
    : await User.find({ _id: { $in: learnerIds } }).sort({ createdAt: -1 })

  const paidEnrollments = enrollments.filter((enrollment) => enrollment.paymentStatus === 'Paid')
  const revenue = paidEnrollments.reduce((sum, enrollment) => sum + (enrollment.amountPaid || enrollment.course?.price || 0), 0)
  const roleCounts = ['student', 'instructor', 'admin'].map((role) => ({ role, count: users.filter((user) => user.role === role).length }))
  const categoryMap = {}
  courses.forEach((course) => {
    categoryMap[course.category] = (categoryMap[course.category] || 0) + course.enrolledCount
  })

  res.json({
    totals: {
      revenue,
      users: users.length,
      courses: courses.length,
      enrollments: enrollments.length,
      paidOrders: paidEnrollments.length,
      freeOrders: enrollments.filter((enrollment) => enrollment.paymentStatus === 'Free').length,
      activeCourses: courses.filter((course) => course.published).length,
    },
    roleCounts,
    recentUsers: users.slice(0, 6).map((user) => ({ _id: user._id, name: user.name, email: user.email, role: user.role, status: user.status })),
    recentEnrollments: enrollments.slice(0, 8),
    recentPayments: paidEnrollments.slice(0, 8),
    enrollmentsByCategory: Object.entries(categoryMap).map(([category, count]) => ({ category, count })),
  })
})
