import { CheckCircle2, Loader2, ReceiptText } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { api } from '../api/api.js'
import TopNav from '../components/TopNav.jsx'
import { useAuth } from '../store/AuthContext.jsx'

function StripeSuccessPage() {
  const [params] = useSearchParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [enrollment, setEnrollment] = useState(null)
  const [message, setMessage] = useState('Verifying Stripe payment...')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const sessionId = params.get('session_id')
    if (!sessionId) {
      setMessage('Stripe session id is missing.')
      setLoading(false)
      return
    }

    api.confirmStripeCheckout(sessionId, user)
      .then((nextEnrollment) => {
        setEnrollment(nextEnrollment)
        setMessage('Payment complete. Your course content is ready.')
      })
      .catch((error) => setMessage(error.message))
      .finally(() => setLoading(false))
  }, [params, user])

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <TopNav />
      <main className="mx-auto max-w-3xl px-5 py-10 sm:px-8">
        <section className="rounded-md border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-start gap-4">
            <span className={'grid h-12 w-12 shrink-0 place-items-center rounded-md ' + (loading ? 'bg-cyan-50 text-cyan-700' : enrollment ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700')}>
              {loading ? <Loader2 className="animate-spin" size={22} /> : <CheckCircle2 size={22} />}
            </span>
            <div>
              <p className="text-sm font-black text-cyan-700">Stripe Gateway</p>
              <h1 className="mt-1 text-3xl font-black tracking-normal">{enrollment ? 'Payment Complete' : 'Payment Verification'}</h1>
              <p className="mt-3 text-sm leading-6 text-slate-600">{message}</p>
            </div>
          </div>

          {enrollment && (
            <div className="mt-6 rounded-md border border-slate-200 bg-slate-50 p-5">
              <h2 className="inline-flex items-center gap-2 text-lg font-black"><ReceiptText size={18} /> Receipt</h2>
              <div className="mt-4 grid gap-3 text-sm text-slate-700">
                <p><span className="font-black">Course:</span> {enrollment.course?.title}</p>
                <p><span className="font-black">Receipt:</span> {enrollment.receiptNumber}</p>
                <p><span className="font-black">Amount:</span> {enrollment.currency || 'LKR'} {Number(enrollment.amountPaid || 0).toLocaleString()}</p>
                <p><span className="font-black">Method:</span> {enrollment.paymentMethod}</p>
                <p><span className="font-black">Transaction:</span> {enrollment.transactionId}</p>
              </div>
              <button type="button" onClick={() => navigate('/learn/' + enrollment._id)} className="mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-md bg-slate-950 px-5 text-sm font-black text-white hover:bg-cyan-700">
                <CheckCircle2 size={18} /> Continue to Course
              </button>
            </div>
          )}

          {!loading && !enrollment && (
            <Link to="/courses" className="mt-6 inline-flex h-11 items-center rounded-md bg-slate-950 px-5 text-sm font-black text-white hover:bg-cyan-700">Back to Courses</Link>
          )}
        </section>
      </main>
    </div>
  )
}

export default StripeSuccessPage
