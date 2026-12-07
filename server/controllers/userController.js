import asyncHandler from 'express-async-handler'
import User from '../models/User.js'

export const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find({}).select('-password').sort({ createdAt: -1 })
  res.json(users)
})

export const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)
  if (!user) {
    res.status(404)
    throw new Error('User not found')
  }
  if (req.body.role && !['student', 'instructor', 'admin'].includes(req.body.role)) {
    res.status(400)
    throw new Error('Invalid user role')
  }
  if (req.body.status && !['Active', 'Blocked'].includes(req.body.status)) {
    res.status(400)
    throw new Error('Invalid user status')
  }
  if (req.params.id === req.user._id.toString()) {
    const demotingSelf = req.body.role && req.body.role !== 'admin'
    const blockingSelf = req.body.status && req.body.status !== 'Active'
    if (demotingSelf || blockingSelf) {
      res.status(400)
      throw new Error('Admin cannot remove own access')
    }
  }

  user.name = req.body.name ?? user.name
  user.phone = req.body.phone ?? user.phone
  user.role = req.body.role ?? user.role
  user.status = req.body.status ?? user.status
  await user.save()

  const safe = user.toObject()
  delete safe.password
  res.json(safe)
})

export const deleteUser = asyncHandler(async (req, res) => {
  if (req.params.id === req.user._id.toString()) {
    res.status(400)
    throw new Error('Admin cannot delete own account')
  }
  const user = await User.findById(req.params.id)
  if (!user) {
    res.status(404)
    throw new Error('User not found')
  }
  await user.deleteOne()
  res.json({ message: 'User deleted' })
})