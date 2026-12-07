import mongoose from 'mongoose'

const enrollmentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  progress: { type: Number, min: 0, max: 100, default: 0 },
  status: { type: String, enum: ['Learning', 'Completed', 'Cancelled'], default: 'Learning' },
  paymentStatus: { type: String, enum: ['Pending', 'Paid', 'Free', 'Failed'], default: 'Pending' },
  amountPaid: { type: Number, min: 0, default: 0 },
  currency: { type: String, default: 'LKR' },
  paymentMethod: { type: String, default: '' },
  transactionId: { type: String, default: '' },
  receiptNumber: { type: String, default: '' },
  paidAt: { type: Date },
  billingName: { type: String, default: '' },
  billingEmail: { type: String, default: '' },
  billingPhone: { type: String, default: '' },
  cardLast4: { type: String, default: '' },
}, { timestamps: true })

enrollmentSchema.index({ user: 1, course: 1 }, { unique: true })

const Enrollment = mongoose.model('Enrollment', enrollmentSchema)
export default Enrollment
