import mongoose from 'mongoose'

const lessonSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  duration: { type: String, default: '20 min' },
  fileUrl: { type: String, default: '' },
  fileType: { type: String, default: '' },
  preview: { type: Boolean, default: false },
}, { timestamps: true })

const resourceSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  fileUrl: { type: String, required: true },
  fileType: { type: String, default: 'pdf' },
  category: { type: String, default: 'Course Material' },
}, { timestamps: true })

const courseSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  category: { type: String, required: true, trim: true },
  level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
  description: { type: String, required: true },
  instructorName: { type: String, required: true },
  instructor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  price: { type: Number, required: true, min: 0 },
  image: { type: String, required: true },
  rating: { type: Number, default: 4.7 },
  enrolledCount: { type: Number, default: 0 },
  duration: { type: String, default: '6 weeks' },
  lessons: [lessonSchema],
  resources: [resourceSchema],
  published: { type: Boolean, default: true },
  featured: { type: Boolean, default: false },
}, { timestamps: true })

const Course = mongoose.model('Course', courseSchema)
export default Course
