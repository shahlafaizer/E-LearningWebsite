import path from 'path'
import { fileURLToPath } from 'url'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import mongoose from 'mongoose'
import morgan from 'morgan'
import { bootstrapDemoData } from './config/bootstrapDemo.js'
import connectDB from './config/db.js'
import { errorHandler, notFound } from './middleware/errorMiddleware.js'
import authRoutes from './routes/authRoutes.js'
import courseRoutes from './routes/courseRoutes.js'
import dashboardRoutes from './routes/dashboardRoutes.js'
import enrollmentRoutes from './routes/enrollmentRoutes.js'
import userRoutes from './routes/userRoutes.js'

dotenv.config()

const app = express()
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const allowedOrigins = [process.env.CLIENT_URL, 'http://127.0.0.1:5180', 
  'http://localhost:5180', 'http://127.0.0.1:4180', 'http://localhost:4180'].filter(Boolean)

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) callback(null, true)
    else callback(new Error('Blocked by CORS'))
  },
  credentials: true,
}))
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser())
app.use(morgan('dev'))


app.use('/uploads', express.static(path.join(__dirname, 'uploads')))
app.use('/course-materials', express.static(path.join(__dirname, 'public', 'course-materials')))
app.get('/api/health', (req, res) => res.json({
  status: 'ok',
  project: 'LearnHub E-Learning',
  database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  timestamp: new Date().toISOString(),
}))
app.use('/api/auth', authRoutes)
app.use('/api/courses', courseRoutes)
app.use('/api/enrollments', enrollmentRoutes)
app.use('/api/users', userRoutes)
app.use('/api/dashboard', dashboardRoutes)

const clientDist = path.join(__dirname, '..', 'client', 'dist')
app.use(express.static(clientDist))
app.get(/^\/(?!api).*/, (req, res) => {
  res.sendFile(path.join(clientDist, 'index.html'), (error) => {
    if (error) res.status(404).send('Client build not found. Run npm run build first.')
  })
})

app.use(notFound)
app.use(errorHandler)

const PORT = process.env.PORT || 5010
connectDB()
  .then(async () => {
    await bootstrapDemoData()
    app.listen(PORT, () => console.log('LearnHub API running on port ' + PORT))
  })
  .catch((error) => {
    console.error('MongoDB connection failed: ' + error.message)
    process.exit(1)
  })
