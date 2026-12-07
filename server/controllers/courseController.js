import asyncHandler from 'express-async-handler'
import Course from '../models/Course.js'

function slugify(value) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

function canManageCourse(req, course) {
  return req.user.role === 'admin' || course.instructor?.toString() === req.user._id.toString()
}

export const getCourses = asyncHandler(async (req, res) => {
  const { keyword, category, level } = req.query
  const query = { published: true }
  if (keyword) {
    query.$or = [
      { title: { $regex: keyword, $options: 'i' } },
      { category: { $regex: keyword, $options: 'i' } },
      { description: { $regex: keyword, $options: 'i' } },
      { instructorName: { $regex: keyword, $options: 'i' } },
    ]
  }
  if (category && category !== 'All') query.category = category
  if (level && level !== 'All') query.level = level
  const courses = await Course.find(query).sort({ featured: -1, createdAt: -1 })
  res.json(courses)
})

export const getCourseById = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id).populate('instructor', 'name email role')
  if (!course) {
    res.status(404)
    throw new Error('Course not found')
  }
  res.json(course)
})

export const createCourse = asyncHandler(async (req, res) => {
  const title = req.body.title?.trim()
  if (!title || !req.body.description || !req.body.category || req.body.price === undefined || !req.body.duration) {
    res.status(400)
    throw new Error('Title, description, category, price, and duration are required')
  }
  const slug = req.body.slug?.trim().toLowerCase() || slugify(title) + '-' + Date.now()
  const image = req.file ? '/uploads/' + req.file.filename : req.body.image
  if (!image) {
    res.status(400)
    throw new Error('Course thumbnail is required')
  }
  const course = await Course.create({
    title,
    slug,
    category: req.body.category,
    level: req.body.level || 'Beginner',
    description: req.body.description,
    price: Number(req.body.price),
    duration: req.body.duration,
    image,
    featured: req.body.featured === 'true' || req.body.featured === true,
    instructor: req.user._id,
    instructorName: req.body.instructorName || req.user.name,
  })
  res.status(201).json(course)
})

export const updateCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id)
  if (!course) {
    res.status(404)
    throw new Error('Course not found')
  }
  if (!canManageCourse(req, course)) {
    res.status(403)
    throw new Error('Only course owner or admin can update this course')
  }
  const next = { ...req.body }
  if (req.file) next.image = '/uploads/' + req.file.filename
  if (next.price !== undefined) next.price = Number(next.price)
  Object.assign(course, next)
  if (req.body.title) course.title = req.body.title.trim()
  await course.save()
  res.json(course)
})

export const deleteCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id)
  if (!course) {
    res.status(404)
    throw new Error('Course not found')
  }
  if (!canManageCourse(req, course)) {
    res.status(403)
    throw new Error('Only course owner or admin can delete this course')
  }
  await course.deleteOne()
  res.json({ message: 'Course deleted' })
})

export const addLecture = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id)
  if (!course) {
    res.status(404)
    throw new Error('Course not found')
  }
  if (!canManageCourse(req, course)) {
    res.status(403)
    throw new Error('Only course owner or admin can add lectures')
  }
  const title = req.body.title?.trim()
  if (!title) {
    res.status(400)
    throw new Error('Lecture title is required')
  }
  const fileUrl = req.file ? '/uploads/' + req.file.filename : req.body.fileUrl || ''
  course.lessons.push({
    title,
    description: req.body.description || '',
    duration: req.body.duration || '20 min',
    fileUrl,
    fileType: req.file?.mimetype || req.body.fileType || '',
  })
  await course.save()
  res.status(201).json(course)
})

export const deleteLecture = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id)
  if (!course) {
    res.status(404)
    throw new Error('Course not found')
  }
  if (!canManageCourse(req, course)) {
    res.status(403)
    throw new Error('Only course owner or admin can delete lectures')
  }
  const lecture = course.lessons.id(req.params.lectureId)
  if (!lecture) {
    res.status(404)
    throw new Error('Lecture not found')
  }
  lecture.deleteOne()
  await course.save()
  res.json(course)
})