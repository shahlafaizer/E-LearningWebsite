import { BookOpen, CreditCard, Home, LogOut, Presentation, Users } from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../store/AuthContext.jsx'

function AdminSidebar() {
  const { logout, user } = useAuth()
  const navigate = useNavigate()
  const navClass = ({ isActive }) => [
    'flex h-12 items-center gap-3 rounded-md px-4 text-sm font-bold transition',
    isActive ? 'border border-slate-950 bg-white text-slate-950 shadow-sm' : 'text-slate-700 hover:bg-white hover:text-slate-950',
  ].join(' ')

  const signOut = () => {
    logout()
    navigate('/login')
  }

  return (
    <aside className="flex w-full shrink-0 flex-col gap-3 border-b border-slate-200 bg-slate-50 p-4 lg:w-56 lg:border-b-0 lg:border-r lg:p-5">
      <NavLink className={navClass} to="/admin" end><Home size={20} /> Home</NavLink>
      <NavLink className={navClass} to="/admin/courses"><BookOpen size={20} /> Courses</NavLink>
      <NavLink className={navClass} to="/admin/lectures"><Presentation size={20} /> Lectures</NavLink>
      <NavLink className={navClass} to="/admin/payments"><CreditCard size={20} /> Payments</NavLink>
      {user?.role === 'admin' && <NavLink className={navClass} to="/admin/users"><Users size={20} /> Users</NavLink>}
      <button type="button" className="flex h-12 items-center gap-3 rounded-md px-4 text-left text-sm font-bold text-slate-700 transition hover:bg-white hover:text-slate-950" onClick={signOut}>
        <LogOut size={20} /> Logout
      </button>
    </aside>
  )
}

export default AdminSidebar
