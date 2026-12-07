import { GraduationCap, LogIn, UserRound } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../store/AuthContext.jsx'

function TopNav() {
  const { user } = useAuth()
  const linkClass = ({ isActive }) => [
    'inline-flex h-10 items-center gap-2 rounded-md px-3 text-sm font-semibold transition',
    isActive ? 'bg-slate-950 text-white' : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950',
  ].join(' ')

  return (
    <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-5 backdrop-blur lg:px-8">
      <Link to="/" className="inline-flex items-center gap-3 text-2xl font-black tracking-normal text-slate-950">
        <span className="grid h-10 w-10 place-items-center rounded-md bg-slate-950 text-white"><GraduationCap size={23} /></span>
        LearnHub
      </Link>
      <nav className="flex flex-wrap items-center justify-end gap-1">
        <NavLink className={linkClass} to="/">Home</NavLink>
        <NavLink className={linkClass} to="/courses">Courses</NavLink>
        <NavLink className={linkClass} to="/about">About</NavLink>
        {user ? <NavLink className={linkClass} to="/account"><UserRound size={17} /> Account</NavLink> : <NavLink className={linkClass} to="/login"><LogIn size={17} /> Account</NavLink>}
      </nav>
    </header>
  )
}

export default TopNav
