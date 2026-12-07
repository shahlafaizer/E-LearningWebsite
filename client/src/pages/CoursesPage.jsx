import { Banknote, Building2, CheckCircle2, CreditCard, Landmark, Loader2, LockKeyhole, Search, ShieldCheck, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api/api.js'
import CourseCard from '../components/CourseCard.jsx'
import TopNav from '../components/TopNav.jsx'
import { useAuth } from '../store/AuthContext.jsx'

const paymentMethods = [
  {
    id: 'Cash on Delivery',
    label: 'Cash on Delivery',
    detail: 'Manual payment',
    Icon: Banknote,
  },
  {
    id: 'Card Payment',
    label: 'Card Payment',
    detail: 'Visa / Mastercard',
    Icon: CreditCard,
  },
  {
    id: 'Bank Transfer',
    label: 'Bank Transfer',
    detail: 'Reference verified',
    Icon: Landmark,
  },
  {
    id: 'Stripe Gateway',
    label: 'Stripe Gateway',
    detail: 'Secure online pay',
    Icon: ShieldCheck,
  },
]

const defaultCheckout = {
  billingName: '',
  billingEmail: '',
  billingPhone: '',
  paymentMethod: 'Cash on Delivery',
  cardName: '',
  cardNumber: '',
  cardExpiry: '',
  cardCvc: '',
  bankName: '',
  bankReference: '',
  stripeEmail: '',
}

function CoursesPage() {
  const [courses, setCourses] = useState([])
  const [enrollments, setEnrollments] = useState([])
  const [filter, setFilter] = useState({ keyword: '', category: 'All', level: 'All' })
  const [checkoutCourse, setCheckoutCourse] = useState(null)
  const [checkout, setCheckout] = useState(defaultCheckout)
  const [paidEnrollment, setPaidEnrollment] = useState(null)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const { user } = useAuth()
  const navigate = useNavigate()
  const enrollmentByCourse = useMemo(() => {
    return new Map(enrollments.map((item) => [item.course?._id, item]))
  }, [enrollments])

  const selectedPayment = paymentMethods.find((method) => method.id === checkout.paymentMethod) || paymentMethods[0]
  const categories = useMemo(() => {
    return ['All', ...Array.from(new Set(courses.map((course) => course.category).filter(Boolean))).sort()]
  }, [courses])

  const loadCourses = () => api.courses(filter).then(setCourses).catch((error) => setMessage(error.message))
  useEffect(() => { loadCourses() }, [])

  const loadEnrollments = () => {
    if (!user) return setEnrollments([])
    return api.myEnrollments(user).then(setEnrollments).catch((error) => setMessage(error.message))
  }
  useEffect(() => { loadEnrollments() }, [user?._id])

  useEffect(() => {
    if (!checkoutCourse || !user) return
    setPaidEnrollment(null)
    setCheckout({
      ...defaultCheckout,
      billingName: user.name || '',
      billingEmail: user.email || '',
      billingPhone: user.phone || '',
      cardName: user.name || '',
      stripeEmail: user.email || '',
    })
  }, [checkoutCourse, user])

  const openCheckout = (course) => {
    setPaidEnrollment(null)
    setCheckoutCourse(course)
  }

  const study = async (course) => {
    if (!user) return navigate('/login?redirect=/courses')
    const existing = enrollmentByCourse.get(course._id)
    if (['Paid', 'Free'].includes(existing?.paymentStatus)) {
      return navigate('/learn/' + existing._id)
    }
    if (Number(course.price || 0) > 0) {
      openCheckout(course)
      return
    }
    await completeEnrollment(course, { paymentMethod: 'Free' }, true)
  }

  const paymentPayload = () => {
    const payload = {
      billingName: checkout.billingName,
      billingEmail: checkout.billingEmail,
      billingPhone: checkout.billingPhone,
      paymentMethod: checkout.paymentMethod,
    }

    if (checkout.paymentMethod === 'Card Payment') {
      return {
        ...payload,
        cardNumber: checkout.cardNumber,
        cardName: checkout.cardName,
        cardExpiry: checkout.cardExpiry,
        cardCvc: checkout.cardCvc,
      }
    }

    if (checkout.paymentMethod === 'Bank Transfer') {
      return {
        ...payload,
        bankName: checkout.bankName,
        bankReference: checkout.bankReference,
        transactionId: 'BANK-' + checkout.bankReference,
      }
    }

    return {
      ...payload,
    }
  }

  const completeEnrollment = async (course, payload, autoContinue = false) => {
    setLoading(true)
    setMessage('')
    try {
      const enrollment = await api.enroll(course._id, user, payload)
      await loadEnrollments()
      if (autoContinue) {
        setCheckoutCourse(null)
        setMessage('Access unlocked for ' + course.title)
        navigate('/learn/' + enrollment._id)
        return
      }
      setPaidEnrollment(enrollment)
      setMessage('Payment complete. Course content is ready for ' + course.title)
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  const startStripeCheckout = async (course) => {
    setLoading(true)
    setMessage('')
    try {
      const session = await api.createStripeCheckout({
        courseId: course._id,
        billingName: checkout.billingName,
        billingEmail: checkout.billingEmail,
        billingPhone: checkout.billingPhone,
      }, user)
      window.location.href = session.url
    } catch (error) {
      setMessage(error.message)
      setLoading(false)
    }
  }

  const continueToCourse = () => {
    if (!paidEnrollment) return
    setCheckoutCourse(null)
    navigate('/learn/' + paidEnrollment._id)
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <TopNav />
      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <div className="mb-6 flex flex-col gap-2">
          <h1 className="text-3xl font-black tracking-normal">Course Marketplace</h1>
          <p className="max-w-3xl text-sm leading-6 text-slate-600">Browse expert-led courses, pay securely online, and unlock course files, PDFs, and learning content immediately.</p>
        </div>
        <div className="flex flex-col gap-4 rounded-md border border-slate-200 bg-white p-5 shadow-sm lg:flex-row lg:items-end">
          <label className="grid flex-1 gap-2 text-sm font-bold text-slate-700">Search
            <input value={filter.keyword} onChange={(event) => setFilter({ ...filter, keyword: event.target.value })} className="h-11 rounded-md border border-slate-300 px-3 outline-none focus:border-cyan-500" placeholder="Search courses" />
          </label>
          <label className="grid gap-2 text-sm font-bold text-slate-700">Category
            <select value={filter.category} onChange={(event) => setFilter({ ...filter, category: event.target.value })} className="h-11 rounded-md border border-slate-300 px-3 outline-none focus:border-cyan-500">
              {categories.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label className="grid gap-2 text-sm font-bold text-slate-700">Level
            <select value={filter.level} onChange={(event) => setFilter({ ...filter, level: event.target.value })} className="h-11 rounded-md border border-slate-300 px-3 outline-none focus:border-cyan-500">
              {['All', 'Beginner', 'Intermediate', 'Advanced'].map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <button type="button" onClick={loadCourses} className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-slate-950 px-5 text-sm font-black text-white hover:bg-cyan-700"><Search size={17} /> Apply</button>
        </div>
        {message && <p className="mt-4 rounded-md border border-cyan-200 bg-cyan-50 px-4 py-3 text-sm font-bold text-cyan-800">{message}</p>}
        <section className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {courses.map((course) => <CourseCard key={course._id} course={course} status={enrollmentByCourse.get(course._id)} onStudy={study} />)}
        </section>
      </main>
      {checkoutCourse && (
        <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-950/70 px-4 py-6">
          <section className="w-full max-w-4xl rounded-md bg-white p-5 shadow-xl sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="inline-flex items-center gap-2 text-sm font-black text-cyan-700"><LockKeyhole size={16} /> Secure Checkout</p>
                <h2 className="mt-1 text-2xl font-black">{checkoutCourse.title}</h2>
                <p className="mt-2 text-sm text-slate-600">Amount: <span className="font-black text-slate-950">LKR {Number(checkoutCourse.price || 0).toLocaleString()}</span></p>
              </div>
              <button type="button" onClick={() => setCheckoutCourse(null)} className="grid h-10 w-10 place-items-center rounded-md border border-slate-300 text-slate-700 hover:bg-slate-100" aria-label="Close checkout">
                <X size={18} />
              </button>
            </div>

            {paidEnrollment ? (
              <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_320px]">
                <section className="rounded-md border border-emerald-200 bg-emerald-50 p-5">
                  <p className="inline-flex items-center gap-2 text-sm font-black text-emerald-700"><CheckCircle2 size={18} /> Payment Complete</p>
                  <h3 className="mt-3 text-2xl font-black text-emerald-950">Your course is ready</h3>
                  <p className="mt-2 text-sm leading-6 text-emerald-800">Continue to open the selected course lessons, PDF files, and project resources.</p>
                  <button type="button" onClick={continueToCourse} className="mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-md bg-slate-950 px-5 text-sm font-black text-white hover:bg-cyan-700">
                    <CheckCircle2 size={18} /> Continue to Course
                  </button>
                </section>
                <aside className="rounded-md border border-slate-200 p-5">
                  <h3 className="text-lg font-black">Receipt</h3>
                  <div className="mt-4 grid gap-3 text-sm text-slate-700">
                    <p><span className="font-black">Receipt:</span> {paidEnrollment.receiptNumber}</p>
                    <p><span className="font-black">Method:</span> {paidEnrollment.paymentMethod}</p>
                    <p><span className="font-black">Amount:</span> {paidEnrollment.currency || 'LKR'} {Number(paidEnrollment.amountPaid || 0).toLocaleString()}</p>
                    <p><span className="font-black">Transaction:</span> {paidEnrollment.transactionId}</p>
                  </div>
                </aside>
              </div>
            ) : (
              <form onSubmit={(event) => {
                event.preventDefault()
                completeEnrollment(checkoutCourse, paymentPayload())
              }} className="mt-6 grid gap-5">
                <section className="grid gap-4 rounded-md border border-slate-200 p-4 sm:grid-cols-3">
                  <label className="grid gap-2 text-sm font-bold text-slate-700">Billing Name
                    <input value={checkout.billingName} onChange={(event) => setCheckout({ ...checkout, billingName: event.target.value })} required className="h-11 rounded-md border border-slate-300 px-3 outline-none focus:border-cyan-500" />
                  </label>
                  <label className="grid gap-2 text-sm font-bold text-slate-700">Billing Email
                    <input value={checkout.billingEmail} onChange={(event) => setCheckout({ ...checkout, billingEmail: event.target.value, stripeEmail: event.target.value })} type="email" required className="h-11 rounded-md border border-slate-300 px-3 outline-none focus:border-cyan-500" />
                  </label>
                  <label className="grid gap-2 text-sm font-bold text-slate-700">Phone
                    <input value={checkout.billingPhone} onChange={(event) => setCheckout({ ...checkout, billingPhone: event.target.value })} required className="h-11 rounded-md border border-slate-300 px-3 outline-none focus:border-cyan-500" />
                  </label>
                </section>

                <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {paymentMethods.map(({ id, label, detail, Icon }) => {
                    const active = checkout.paymentMethod === id
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setCheckout({ ...checkout, paymentMethod: id })}
                        className={'flex min-h-[86px] items-center gap-3 rounded-md border p-4 text-left transition ' + (active ? 'border-cyan-500 bg-cyan-50 text-cyan-950 shadow-sm' : 'border-slate-200 bg-white text-slate-700 hover:border-cyan-300')}
                      >
                        <span className={'grid h-11 w-11 place-items-center rounded-md ' + (active ? 'bg-white text-cyan-700' : 'bg-slate-100 text-slate-600')}>
                          <Icon size={20} />
                        </span>
                        <span>
                          <span className="block text-sm font-black">{label}</span>
                          <span className="mt-1 block text-xs font-bold text-slate-500">{detail}</span>
                        </span>
                      </button>
                    )
                  })}
                </section>

                <section className="rounded-md border border-slate-200 p-4">
                  <div className="mb-4 flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-md bg-slate-100 text-slate-700">
                      <selectedPayment.Icon size={19} />
                    </span>
                    <div>
                      <h3 className="font-black">{selectedPayment.label}</h3>
                      <p className="text-sm font-bold text-slate-500">Payment unlocks this selected course instantly.</p>
                    </div>
                  </div>

                  {checkout.paymentMethod === 'Card Payment' && (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="grid gap-2 text-sm font-bold text-slate-700">Name on Card
                        <input value={checkout.cardName} onChange={(event) => setCheckout({ ...checkout, cardName: event.target.value })} required className="h-11 rounded-md border border-slate-300 px-3 outline-none focus:border-cyan-500" />
                      </label>
                      <label className="grid gap-2 text-sm font-bold text-slate-700">Card Number
                        <input value={checkout.cardNumber} onChange={(event) => setCheckout({ ...checkout, cardNumber: event.target.value })} inputMode="numeric" required className="h-11 rounded-md border border-slate-300 px-3 outline-none focus:border-cyan-500" />
                      </label>
                      <label className="grid gap-2 text-sm font-bold text-slate-700">Expiry
                        <input value={checkout.cardExpiry} onChange={(event) => setCheckout({ ...checkout, cardExpiry: event.target.value })} placeholder="MM/YY" required className="h-11 rounded-md border border-slate-300 px-3 outline-none focus:border-cyan-500" />
                      </label>
                      <label className="grid gap-2 text-sm font-bold text-slate-700">CVV
                        <input value={checkout.cardCvc} onChange={(event) => setCheckout({ ...checkout, cardCvc: event.target.value })} inputMode="numeric" required className="h-11 rounded-md border border-slate-300 px-3 outline-none focus:border-cyan-500" />
                      </label>
                    </div>
                  )}

                  {checkout.paymentMethod === 'Bank Transfer' && (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 sm:col-span-2">
                        <p className="inline-flex items-center gap-2 font-black"><Building2 size={16} /> LearnHub Business Account</p>
                        <p className="mt-2 font-bold">Account: 0123456789 | Branch: Colombo | Amount: LKR {Number(checkoutCourse.price || 0).toLocaleString()}</p>
                      </div>
                      <label className="grid gap-2 text-sm font-bold text-slate-700">Bank Name
                        <input value={checkout.bankName} onChange={(event) => setCheckout({ ...checkout, bankName: event.target.value })} required className="h-11 rounded-md border border-slate-300 px-3 outline-none focus:border-cyan-500" />
                      </label>
                      <label className="grid gap-2 text-sm font-bold text-slate-700">Reference Number
                        <input value={checkout.bankReference} onChange={(event) => setCheckout({ ...checkout, bankReference: event.target.value })} required className="h-11 rounded-md border border-slate-300 px-3 outline-none focus:border-cyan-500" />
                      </label>
                    </div>
                  )}

                  {checkout.paymentMethod === 'Stripe Gateway' && (
                    <div className="grid gap-4">
                      <div className="rounded-md border border-cyan-200 bg-cyan-50 p-4 text-sm text-cyan-900">
                        <p className="inline-flex items-center gap-2 font-black"><ShieldCheck size={16} /> Stripe Gateway</p>
                        <p className="mt-2 font-bold">You will be redirected to the real Stripe Checkout page to complete this payment securely.</p>
                      </div>
                    </div>
                  )}
                </section>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm font-bold text-slate-500">Full card and bank details are not saved after checkout.</p>
                  <button
                    disabled={loading}
                    onClick={(event) => {
                      if (checkout.paymentMethod !== 'Stripe Gateway') return
                      event.preventDefault()
                      startStripeCheckout(checkoutCourse)
                    }}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-slate-950 px-5 text-sm font-black text-white hover:bg-cyan-700 disabled:bg-slate-400"
                  >
                    {loading ? <Loader2 className="animate-spin" size={18} /> : <CreditCard size={18} />}
                    {loading ? 'Processing...' : checkout.paymentMethod === 'Stripe Gateway' ? 'Continue to Stripe' : 'Pay LKR ' + Number(checkoutCourse.price || 0).toLocaleString()}
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>
      )}
    </div>
  )
}

export default CoursesPage
