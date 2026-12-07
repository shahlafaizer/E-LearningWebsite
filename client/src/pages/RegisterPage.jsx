import { UserPlus } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api/api.js'
import TopNav from '../components/TopNav.jsx'
import { useAuth } from '../store/AuthContext.jsx'

function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' })
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const { setCredentials } = useAuth()
  const navigate = useNavigate()

  const submit = async (event) => {
    event.preventDefault()
    if (form.password !== form.confirmPassword) return setMessage('Passwords do not match')
    setLoading(true)
    setMessage('')
    try {
      const user = await api.register(form)
      setCredentials(user)
      navigate('/courses')
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <TopNav />
      <main className="mx-auto max-w-3xl px-5 py-10 sm:px-8">
        <section className="rounded-md border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="inline-flex items-center gap-3 text-3xl font-black"><UserPlus className="text-cyan-700" /> Create Student Account</h1>
          <form onSubmit={submit} className="mt-7 grid gap-4 sm:grid-cols-2">
            <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Full name" required className="h-12 rounded-md border border-slate-300 px-3 outline-none focus:border-cyan-500" />
            <input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="Phone number" className="h-12 rounded-md border border-slate-300 px-3 outline-none focus:border-cyan-500" />
            <input value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} type="email" placeholder="Email address" required className="h-12 rounded-md border border-slate-300 px-3 outline-none focus:border-cyan-500 sm:col-span-2" />
            <input value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} type="password" placeholder="Password" required className="h-12 rounded-md border border-slate-300 px-3 outline-none focus:border-cyan-500" />
            <input value={form.confirmPassword} onChange={(event) => setForm({ ...form, confirmPassword: event.target.value })} type="password" placeholder="Confirm password" required className="h-12 rounded-md border border-slate-300 px-3 outline-none focus:border-cyan-500" />
            <button disabled={loading} className="h-12 rounded-md bg-slate-950 px-5 text-sm font-black text-white hover:bg-cyan-700 disabled:bg-slate-400 sm:col-span-2">{loading ? 'Creating...' : 'Register'}</button>
          </form>
          {message && <p className="mt-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-700">{message}</p>}
          <p className="mt-5 text-sm text-slate-600">Already registered? <Link to="/login" className="font-black text-cyan-700">Login</Link></p>
        </section>
      </main>
    </div>
  )
}

export default RegisterPage