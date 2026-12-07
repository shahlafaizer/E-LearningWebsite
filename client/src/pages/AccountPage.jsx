import { BookOpen, CreditCard, ShieldCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/api.js'
import TopNav from '../components/TopNav.jsx'
import { useAuth } from '../store/AuthContext.jsx'

function AccountPage() {
  const { user, logout } = useAuth()
  const [enrollments, setEnrollments] = useState([])
  const [message, setMessage] = useState('')

  useEffect(() => {
    api.myEnrollments(user).then(setEnrollments).catch((error) => setMessage(error.message))
  }, [])

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <TopNav />
      <main className="mx-auto grid max-w-6xl gap-6 px-5 py-10 sm:px-8 lg:grid-cols-[320px_1fr]">
        <section className="rounded-md border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-3xl font-black">My Account</h1>
          <div className="mt-5 grid gap-2 text-sm text-slate-700">
            <p><span className="font-black">Name:</span> {user.name}</p>
            <p><span className="font-black">Email:</span> {user.email}</p>
            <p><span className="font-black">Role:</span> <span className="capitalize">{user.role}</span></p>
            <p><span className="font-black">Status:</span> {user.status}</p>
          </div>
          <div className="mt-6 grid gap-2">
            {['admin', 'instructor'].includes(user.role) && <Link to="/admin/courses" className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-slate-950 px-4 text-sm font-black text-white hover:bg-cyan-700"><ShieldCheck size={17} /> Admin Panel</Link>}
            <button type="button" onClick={logout} className="h-11 rounded-md border border-slate-300 px-4 text-sm font-black text-slate-800 hover:bg-slate-100">Logout</button>
          </div>
        </section>
        <section className="rounded-md border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="inline-flex items-center gap-2 text-2xl font-black"><BookOpen size={22} /> My Enrolled Courses</h2>
          {message && <p className="mt-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-700">{message}</p>}
          <div className="mt-5 grid gap-4">
            {enrollments.map((item) => (
              <article key={item._id} className="rounded-md border border-slate-200 p-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="font-black">{item.course?.title}</h3>
                    <p className="text-sm text-slate-600">{item.course?.category} - {item.status}</p>
                    <p className="mt-1 inline-flex items-center gap-2 text-xs font-black text-slate-500"><CreditCard size={14} /> {item.paymentStatus} {item.receiptNumber ? '- ' + item.receiptNumber : ''}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-cyan-50 px-3 py-2 text-sm font-black text-cyan-800">{item.progress}% complete</span>
                    {['Paid', 'Free'].includes(item.paymentStatus) && <Link to={'/learn/' + item._id} className="inline-flex h-10 items-center rounded-md bg-slate-950 px-3 text-sm font-black text-white hover:bg-cyan-700">Continue</Link>}
                  </div>
                </div>
                <div className="mt-4 h-2 overflow-hidden rounded bg-slate-100"><div className="h-full bg-cyan-500" style={{ width: item.progress + '%' }} /></div>
              </article>
            ))}
            {!enrollments.length && <p className="text-sm text-slate-500">No enrolled courses yet.</p>}
          </div>
        </section>
      </main>
    </div>
  )
}

export default AccountPage
