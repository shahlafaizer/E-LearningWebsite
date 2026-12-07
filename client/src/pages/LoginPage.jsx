import { LockKeyhole } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { api } from '../api/api.js'
import TopNav from '../components/TopNav.jsx'
import { useAuth } from '../store/AuthContext.jsx'

const presets = {
  student: { email: 'student@learnhub.com', password: 'Student@123' },
  instructor: { email: 'instructor@learnhub.com', password: 'Instructor@123' },
  admin: { email: 'admin@learnhub.com', password: 'Admin@123' },
}

function LoginPage() {
  const [loginType, setLoginType] = useState('student')
  const [form, setForm] = useState(presets.student)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { setCredentials } = useAuth()
  const redirect = params.get('redirect') || '/account'

  useEffect(() => { setForm(presets[loginType]) }, [loginType])

  const submit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setMessage('')
    try {
      const user = await api.login({ ...form, loginType })
      setCredentials(user)
      navigate(user.role === 'admin' || user.role === 'instructor' ? '/admin/courses' : redirect)
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <TopNav />
      <main className="mx-auto grid max-w-6xl gap-8 px-5 py-10 sm:px-8 lg:grid-cols-[1fr_420px]">
        <div className="overflow-hidden rounded-md border border-slate-200 bg-slate-950 shadow-sm">
          <img src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1300&q=85" alt="Online learning" className="h-80 w-full object-cover opacity-80 lg:h-full" />
        </div>
        <section className="rounded-md border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="text-3xl font-black">Account Login</h1>
          <div className="mt-5 grid grid-cols-3 gap-2 rounded-md bg-slate-100 p-1">
            {Object.keys(presets).map((role) => <button key={role} type="button" onClick={() => setLoginType(role)} className={'h-10 rounded px-2 text-sm font-black capitalize ' + (loginType === role ? 'bg-slate-950 text-white' : 'text-slate-700 hover:bg-white')}>{role}</button>)}
          </div>
          <form onSubmit={submit} className="mt-6 grid gap-4">
            <label className="grid gap-2 text-sm font-bold text-slate-700">Email
              <input value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} type="email" required className="h-12 rounded-md border border-slate-300 px-3 outline-none focus:border-cyan-500" />
            </label>
            <label className="grid gap-2 text-sm font-bold text-slate-700">Password
              <input value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} type="password" required className="h-12 rounded-md border border-slate-300 px-3 outline-none focus:border-cyan-500" />
            </label>
            <button disabled={loading} className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-slate-950 px-5 text-sm font-black text-white hover:bg-cyan-700 disabled:bg-slate-400"><LockKeyhole size={18} /> {loading ? 'Signing in...' : 'Sign In'}</button>
          </form>
          {message && <p className="mt-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-700">{message}</p>}
          <p className="mt-5 text-sm text-slate-600">New student? <Link to="/register" className="font-black text-cyan-700">Create account</Link></p>
        </section>
      </main>
    </div>
  )
}

export default LoginPage