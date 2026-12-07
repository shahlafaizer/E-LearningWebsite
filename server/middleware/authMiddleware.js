import asyncHandler from 'express-async-handler'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'

export const protect = asyncHandler(async (req, res, next) => {
  let token
  const header = req.headers.authorization
  if (header && header.startsWith('Bearer ')) token = header.split(' ')[1]
  if (!token && req.cookies?.token) token = req.cookies.token
  if (!token) {
    res.status(401)
    throw new Error('Not authorized, no token')
  }

  let decoded
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET)
  } catch (error) {
    res.status(401)
    throw new Error('Not authorized, token failed')
  }

  req.user = await User.findById(decoded.id).select('-password')
  if (!req.user) {
    res.status(401)
    throw new Error('User not found')
  }
  if (req.user.status === 'Blocked') {
    res.status(403)
    throw new Error('Account is blocked')
  }
  next()
})

export const authorize = (...roles) => (req, res, next) => {
  if (req.user && roles.includes(req.user.role)) return next()
  res.status(403)
  next(new Error('Access denied for this role'))
}

export const admin = authorize('admin')
export const instructorOrAdmin = authorize('instructor', 'admin')