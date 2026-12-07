import asyncHandler from 'express-async-handler'
import jwt from 'jsonwebtoken'
import validator from 'validator'
import User from '../models/User.js'

function tokenFor(id) {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not configured')
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' })
}

function formatUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    status: user.status,
    token: tokenFor(user._id),
  }
}

export const register = asyncHandler(async (req, res) => {
  const name = req.body.name?.trim()
  const email = req.body.email?.trim().toLowerCase()
  const password = req.body.password
  const phone = req.body.phone?.trim() || ''

  if (!name || !email || !password) {
    res.status(400)
    throw new Error('Name, email and password are required')
  }
  if (!validator.isEmail(email)) {
    res.status(400)
    throw new Error('Invalid email address')
  }
  if (password.length < 6) {
    res.status(400)
    throw new Error('Password must be at least 6 characters')
  }

  const exists = await User.findOne({ email })
  if (exists) {
    res.status(400)
    throw new Error('Email already registered')
  }

  const user = await User.create({ name, email, password, phone, role: 'student' })
  res.status(201).json(formatUser(user))
})

export const login = asyncHandler(async (req, res) => {
  const email = req.body.email?.trim().toLowerCase()
  const password = req.body.password
  const loginType = req.body.loginType || 'student'

  if (!email || !password) {
    res.status(400)
    throw new Error('Email and password are required')
  }

  const user = await User.findOne({ email })
  if (!user || !(await user.matchPassword(password))) {
    res.status(401)
    throw new Error('Invalid email or password')
  }
  if (user.status === 'Blocked') {
    res.status(403)
    throw new Error('Account is blocked')
  }
  if (loginType === 'admin' && user.role !== 'admin') {
    res.status(403)
    throw new Error('Admin access only')
  }
  if (loginType === 'instructor' && !['instructor', 'admin'].includes(user.role)) {
    res.status(403)
    throw new Error('Instructor access only')
  }
  if (loginType === 'student' && user.role !== 'student') {
    res.status(403)
    throw new Error('Student access only')
  }

  res.json(formatUser(user))
})

export const profile = asyncHandler(async (req, res) => {
  res.json(req.user)
})
