import { BadgeDollarSign, CreditCard, ReceiptText, Users } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { api } from '../api/api.js'
import AdminLayout from '../components/AdminLayout.jsx'
import { useAuth } from '../store/AuthContext.jsx'

function AdminPaymentsPage() {
  const { user } = useAuth()
  const [payments, setPayments] = useState([])
  const [message, setMessage] = useState('')

  useEffect(() => {
    api.enrollments(user).then(setPayments).catch((error) => setMessage(error.message))
  }, [user])

  const summary = useMemo(() => {
    const paid = payments.filter((item) => item.paymentStatus === 'Paid')
    const revenue = paid.reduce((sum, item) => sum + Number(item.amountPaid || item.course?.price || 0), 0)
    const students = new Set(payments.map((item) => item.user?._id).filter(Boolean)).size
    return { paid: paid.length, revenue, students, total: payments.length }
  }, [payments])

  const stats = [
    [BadgeDollarSign, 'Revenue', 'LKR ' + summary.revenue.toLocaleString()],
    [ReceiptText, 'Paid Orders', summary.paid],
    [Users, 'Students', summary.students],
    [CreditCard, 'All Enrollments', summary.total],
  ]

  return (
    <AdminLayout title="Payment Reports">
      {message && <p className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-700">{message}</p>}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(([Icon, label, value]) => (
          <article key={label} className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
            <Icon className="text-cyan-700" size={25} />
            <p className="mt-4 text-sm font-bold text-slate-500">{label}</p>
            <h2 className="mt-1 text-2xl font-black">{value}</h2>
          </article>
        ))}
      </section>
      <section className="mt-6 overflow-x-auto rounded-md border border-slate-300 bg-white shadow-sm">
        <table className="w-full min-w-[980px] border-collapse text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-normal text-slate-600">
            <tr>
              <th className="border border-slate-300 px-4 py-4">Receipt</th>
              <th className="border border-slate-300 px-4 py-4">Student</th>
              <th className="border border-slate-300 px-4 py-4">Course</th>
              <th className="border border-slate-300 px-4 py-4">Amount</th>
              <th className="border border-slate-300 px-4 py-4">Method</th>
              <th className="border border-slate-300 px-4 py-4">Status</th>
              <th className="border border-slate-300 px-4 py-4">Paid At</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((item) => (
              <tr key={item._id} className="hover:bg-slate-50">
                <td className="border border-slate-300 px-4 py-4 font-black text-slate-950">{item.receiptNumber || '-'}</td>
                <td className="border border-slate-300 px-4 py-4"><p className="font-black">{item.user?.name}</p><p className="text-xs text-slate-500">{item.user?.email}</p></td>
                <td className="border border-slate-300 px-4 py-4"><p className="font-black">{item.course?.title}</p><p className="text-xs text-slate-500">{item.course?.category}</p></td>
                <td className="border border-slate-300 px-4 py-4 font-black">{item.currency || 'LKR'} {Number(item.amountPaid || 0).toLocaleString()}</td>
                <td className="border border-slate-300 px-4 py-4">{item.paymentMethod || '-'}</td>
                <td className="border border-slate-300 px-4 py-4"><span className={'rounded px-3 py-1 text-xs font-black ' + (item.paymentStatus === 'Paid' ? 'bg-emerald-50 text-emerald-700' : item.paymentStatus === 'Free' ? 'bg-cyan-50 text-cyan-700' : 'bg-amber-50 text-amber-700')}>{item.paymentStatus}</span></td>
                <td className="border border-slate-300 px-4 py-4">{item.paidAt ? new Date(item.paidAt).toLocaleString() : '-'}</td>
              </tr>
            ))}
            {!payments.length && (
              <tr>
                <td colSpan="7" className="border border-slate-300 px-4 py-8 text-center text-sm font-bold text-slate-500">No payments yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </AdminLayout>
  )
}

export default AdminPaymentsPage
