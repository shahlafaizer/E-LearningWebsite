import { BadgeDollarSign, BookOpen, CreditCard, Layers, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api } from '../api/api.js'
import AdminLayout from '../components/AdminLayout.jsx'
import { useAuth } from '../store/AuthContext.jsx'

function AdminDashboardPage() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [message, setMessage] = useState('')

  useEffect(() => {
    api.dashboard(user).then(setData).catch((error) => setMessage(error.message))
  }, [])

  const totals = data?.totals || {}
  const stats = [
    [Users, user.role === 'instructor' ? 'Learners' : 'Users', totals.users || 0],
    [BookOpen, 'Courses', totals.courses || 0],
    [Layers, 'Enrollments', totals.enrollments || 0],
    [BadgeDollarSign, 'Revenue', 'LKR ' + Number(totals.revenue || 0).toLocaleString()],
    [CreditCard, 'Paid Orders', totals.paidOrders || 0],
  ]

  return (
    <AdminLayout title={user.role === 'instructor' ? 'Instructor Dashboard' : 'Admin Dashboard'}>
      {message && <p className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-700">{message}</p>}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map(([Icon, label, value]) => (
          <article key={label} className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
            <Icon className="text-cyan-700" size={26} />
            <p className="mt-4 text-sm font-bold text-slate-500">{label}</p>
            <h2 className="mt-1 text-2xl font-black">{value}</h2>
          </article>
        ))}
      </section>
      <section className="mt-6 grid gap-5 lg:grid-cols-2">
        <div className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-xl font-black">User Roles</h2>
          <div className="mt-4 grid gap-3">
            {(data?.roleCounts || []).map((item) => <div key={item.role} className="flex justify-between rounded-md bg-slate-50 px-4 py-3 text-sm font-bold capitalize"><span>{item.role}</span><span>{item.count}</span></div>)}
          </div>
        </div>
        <div className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-xl font-black">Recent Enrollments</h2>
          <div className="mt-4 grid gap-3">
            {(data?.recentEnrollments || []).map((item) => <div key={item._id} className="rounded-md bg-slate-50 px-4 py-3 text-sm"><p className="font-black">{item.course?.title}</p><p className="text-slate-600">{item.user?.name} - {item.progress}% - {item.paymentStatus}</p></div>)}
          </div>
        </div>
        <div className="rounded-md border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <h2 className="text-xl font-black">Recent Payments</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {(data?.recentPayments || []).map((item) => <div key={item._id} className="rounded-md bg-slate-50 px-4 py-3 text-sm"><p className="font-black">{item.receiptNumber}</p><p className="text-slate-600">{item.user?.name} - LKR {Number(item.amountPaid || 0).toLocaleString()}</p></div>)}
            {!data?.recentPayments?.length && <p className="text-sm font-bold text-slate-500">No paid orders yet.</p>}
          </div>
        </div>
      </section>
    </AdminLayout>
  )
}

export default AdminDashboardPage
