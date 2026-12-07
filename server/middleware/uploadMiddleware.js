import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import multer from 'multer'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const uploadDir = path.join(__dirname, '..', 'uploads')

const storage = multer.diskStorage({
  destination(req, file, cb) {
    fs.mkdirSync(uploadDir, { recursive: true })
    cb(null, uploadDir)
  },
  filename(req, file, cb) {
    const cleanName = file.originalname.replace(/\s+/g, '-').replace(/[^a-zA-Z0-9._-]/g, '')
    cb(null, Date.now() + '-' + cleanName)
  },
})

function fileFilter(req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase()
  const allowed = ['.jpg', '.jpeg', '.png', '.webp', '.pdf', '.mp4', '.mov', '.doc', '.docx', '.ppt', '.pptx']
  if (allowed.includes(ext)) cb(null, true)
  else cb(new Error('Only image, video, PDF, Word, and PowerPoint files are allowed'))
}

export const upload = multer({ storage, fileFilter, limits: { fileSize: 50 * 1024 * 1024 } })