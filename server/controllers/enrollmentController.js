import asyncHandler from 'express-async-handler'
import Course from '../models/Course.js'
import Enrollment from '../models/Enrollment.js'

function receiptNumber() {
  return 'LH-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 6).toUpperCase()
}

const localPaymentMethods = ['Cash on Delivery', 'Card Payment', 'Bank Transfer']
const paymentMethodAliases = {
  Card: 'Card Payment',
  COD: 'Cash on Delivery',
  Stripe: 'Stripe Gateway',
}

function normalizePaymentMethod(value) {
  const method = value?.trim() || 'Card Payment'
  return paymentMethodAliases[method] || method
}

function paymentPayload(req, course) {
  if (course.price === 0) {
    return {
      paymentStatus: 'Free',
      amountPaid: 0,
      paymentMethod: 'Free',
      transactionId: 'FREE-' + course._id.toString().slice(-6).toUpperCase(),
      receiptNumber: receiptNumber(),
      paidAt: new Date(),
    }
  }

  const billingName = req.body.billingName?.trim() || req.user.name
  const billingEmail = req.body.billingEmail?.trim().toLowerCase() || req.user.email
  const billingPhone = req.body.billingPhone?.trim() || req.user.phone || ''
  const paymentMethod = normalizePaymentMethod(req.body.paymentMethod)
  const cardNumber = String(req.body.cardNumber || '').replace(/\D/g, '')
  const bankReference = (req.body.bankReference || req.body.referenceNumber || '').trim()

  if (!billingName || !billingEmail || !billingPhone) {
    throw Object.assign(new Error('Billing name, email, and phone are required before payment'), { statusCode: 400 })
  }
  if (paymentMethod === 'Stripe Gateway') {
    throw Object.assign(new Error('Use Stripe Checkout to complete Stripe Gateway payment'), { statusCode: 400 })
  }
  if (!localPaymentMethods.includes(paymentMethod)) {
    throw Object.assign(new Error('Choose one of the available payment methods'), { statusCode: 400 })
  }
  if (paymentMethod === 'Card Payment' && cardNumber.length < 12) {
    throw Object.assign(new Error('Enter a valid card number to complete payment'), { statusCode: 400 })
  }
  if (paymentMethod === 'Bank Transfer' && bankReference.length < 4) {
    throw Object.assign(new Error('Enter a valid bank transfer reference number'), { statusCode: 400 })
  }

  const generatedReceipt = receiptNumber()
  const transactionId = req.body.transactionId?.trim()
    || (paymentMethod === 'Bank Transfer' ? 'BANK-' + bankReference.toUpperCase() : '')
    || (paymentMethod === 'Cash on Delivery' ? 'COD-' + generatedReceipt : '')
    || 'TXN-' + generatedReceipt

  return {
    paymentStatus: 'Paid',
    amountPaid: course.price,
    paymentMethod,
    transactionId,
    receiptNumber: generatedReceipt,
    paidAt: new Date(),
    billingName,
    billingEmail,
    billingPhone,
    cardLast4: paymentMethod === 'Card Payment' && cardNumber ? cardNumber.slice(-4) : '',
  }
}

export const enrollCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.courseId)
  if (!course || !course.published) {
    res.status(404)
    throw new Error('Course not found')
  }

  const existing = await Enrollment.findOne({ user: req.user._id, course: course._id })
  if (existing) {
    if (['Paid', 'Free'].includes(existing.paymentStatus)) {
      const populatedExisting = await existing.populate('course')
      return res.json(populatedExisting)
    }
    Object.assign(existing, paymentPayload(req, course))
    await existing.save()
    const populatedExisting = await existing.populate('course')
    return res.json(populatedExisting)
  }

  const enrollment = await Enrollment.create({
    user: req.user._id,
    course: course._id,
    ...paymentPayload(req, course),
  })
  course.enrolledCount += 1
  await course.save()

  const populated = await enrollment.populate('course')
  res.status(201).json(populated)
})

export const getMyEnrollments = asyncHandler(async (req, res) => {
  const enrollments = await Enrollment.find({ user: req.user._id }).populate('course').sort({ createdAt: -1 })
  res.json(enrollments)
})

export const updateProgress = asyncHandler(async (req, res) => {
  const enrollment = await Enrollment.findOne({ _id: req.params.id, user: req.user._id })
  if (!enrollment) {
    res.status(404)
    throw new Error('Enrollment not found')
  }
  if (!['Paid', 'Free'].includes(enrollment.paymentStatus)) {
    res.status(402)
    throw new Error('Complete payment before updating course progress')
  }
  const progress = Number(req.body.progress)
  if (Number.isNaN(progress) || progress < 0 || progress > 100) {
    res.status(400)
    throw new Error('Progress must be between 0 and 100')
  }
  enrollment.progress = progress
  enrollment.status = progress === 100 ? 'Completed' : 'Learning'
  await enrollment.save()
  res.json(enrollment)
})

export const getAllEnrollments = asyncHandler(async (req, res) => {
  const query = {}
  if (req.user.role === 'instructor') {
    const courses = await Course.find({ instructor: req.user._id }).select('_id')
    query.course = { $in: courses.map((course) => course._id) }
  }
  const enrollments = await Enrollment.find(query)
    .populate('course', 'title price instructor instructorName category')
    .populate('user', 'name email role')
    .sort({ createdAt: -1 })
  res.json(enrollments)
})
