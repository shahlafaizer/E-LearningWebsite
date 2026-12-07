import asyncHandler from 'express-async-handler'
import Course from '../models/Course.js'
import Enrollment from '../models/Enrollment.js'

function receiptNumber() {
  return 'LH-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 6).toUpperCase()
}

function stripeSecret() {
  const secret = process.env.STRIPE_SECRET_KEY
  if (!secret) {
    throw Object.assign(new Error('Stripe secret key is not configured. Add STRIPE_SECRET_KEY to server/.env.'), { statusCode: 500 })
  }
  return secret
}

function clientUrl(req) {
  const origin = req.headers.origin
  return process.env.CLIENT_URL || origin || 'http://127.0.0.1:5180'
}

function stripeAmount(amount) {
  return Math.round(Number(amount || 0) * 100)
}

async function stripeRequest(path, { method = 'GET', body } = {}) {
  const secret = stripeSecret()
  const response = await fetch('https://api.stripe.com' + path, {
    method,
    headers: {
      Authorization: 'Basic ' + Buffer.from(secret + ':').toString('base64'),
      ...(body ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}),
    },
    body,
  })
  const data = await response.json()
  if (!response.ok) {
    throw Object.assign(new Error(data.error?.message || 'Stripe payment request failed'), { statusCode: response.status })
  }
  return data
}

export const createStripeCheckoutSession = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.body.courseId)
  if (!course || !course.published) {
    res.status(404)
    throw new Error('Course not found')
  }
  if (Number(course.price || 0) <= 0) {
    res.status(400)
    throw new Error('Stripe Checkout is only needed for paid courses')
  }

  const billingName = req.body.billingName?.trim() || req.user.name
  const billingEmail = req.body.billingEmail?.trim().toLowerCase() || req.user.email
  const billingPhone = req.body.billingPhone?.trim() || req.user.phone || ''

  if (!billingName || !billingEmail || !billingPhone) {
    res.status(400)
    throw new Error('Billing name, email, and phone are required before Stripe payment')
  }

  const baseUrl = clientUrl(req)
  const params = new URLSearchParams()
  params.append('mode', 'payment')
  params.append('success_url', baseUrl + '/stripe/success?session_id={CHECKOUT_SESSION_ID}')
  params.append('cancel_url', baseUrl + '/courses?payment=cancelled')
  params.append('client_reference_id', req.user._id.toString() + ':' + course._id.toString())
  params.append('customer_email', billingEmail)
  params.append('line_items[0][price_data][currency]', (process.env.STRIPE_CURRENCY || 'lkr').toLowerCase())
  params.append('line_items[0][price_data][unit_amount]', String(stripeAmount(course.price)))
  params.append('line_items[0][price_data][product_data][name]', course.title)
  params.append('line_items[0][price_data][product_data][description]', course.description.slice(0, 250))
  params.append('line_items[0][quantity]', '1')
  params.append('metadata[userId]', req.user._id.toString())
  params.append('metadata[courseId]', course._id.toString())
  params.append('metadata[billingName]', billingName)
  params.append('metadata[billingEmail]', billingEmail)
  params.append('metadata[billingPhone]', billingPhone)
  params.append('payment_intent_data[metadata][userId]', req.user._id.toString())
  params.append('payment_intent_data[metadata][courseId]', course._id.toString())

  const session = await stripeRequest('/v1/checkout/sessions', {
    method: 'POST',
    body: params,
  })

  res.status(201).json({ id: session.id, url: session.url })
})

export const confirmStripeCheckoutSession = asyncHandler(async (req, res) => {
  const sessionId = req.body.sessionId || req.query.session_id
  if (!sessionId) {
    res.status(400)
    throw new Error('Stripe session id is required')
  }

  const session = await stripeRequest('/v1/checkout/sessions/' + encodeURIComponent(sessionId) + '?expand[]=payment_intent')
  if (session.metadata?.userId !== req.user._id.toString()) {
    res.status(403)
    throw new Error('Stripe session does not belong to this account')
  }
  if (session.payment_status !== 'paid') {
    res.status(402)
    throw new Error('Stripe payment is not complete yet')
  }

  const course = await Course.findById(session.metadata.courseId)
  if (!course || !course.published) {
    res.status(404)
    throw new Error('Course not found')
  }

  const existing = await Enrollment.findOne({ user: req.user._id, course: course._id })
  const payload = {
    paymentStatus: 'Paid',
    amountPaid: course.price,
    paymentMethod: 'Stripe Gateway',
    transactionId: session.payment_intent?.id || session.id,
    receiptNumber: receiptNumber(),
    paidAt: new Date(),
    billingName: session.metadata.billingName || req.user.name,
    billingEmail: session.metadata.billingEmail || req.user.email,
    billingPhone: session.metadata.billingPhone || req.user.phone || '',
    cardLast4: '',
  }

  if (existing) {
    Object.assign(existing, payload)
    await existing.save()
    const populatedExisting = await existing.populate('course')
    return res.json(populatedExisting)
  }

  const enrollment = await Enrollment.create({
    user: req.user._id,
    course: course._id,
    ...payload,
  })
  course.enrolledCount += 1
  await course.save()

  const populated = await enrollment.populate('course')
  res.status(201).json(populated)
})
