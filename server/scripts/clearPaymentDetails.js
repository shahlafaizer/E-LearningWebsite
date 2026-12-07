import dotenv from 'dotenv'
import connectDB from '../config/db.js'
import Enrollment from '../models/Enrollment.js'

dotenv.config()

async function clearPaymentDetails() {
  await connectDB()
  const result = await Enrollment.updateMany(
    {},
    {
      $set: {
        paymentStatus: 'Pending',
        amountPaid: 0,
        paymentMethod: '',
        transactionId: '',
        receiptNumber: '',
        billingName: '',
        billingEmail: '',
        billingPhone: '',
        cardLast4: '',
      },
      $unset: {
        paidAt: '',
      },
    },
  )

  console.log('Saved payment details cleared from enrollments:', result.modifiedCount)
  process.exit(0)
}

clearPaymentDetails().catch((error) => {
  console.error(error)
  process.exit(1)
})
