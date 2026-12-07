import { ArrowRight, BookOpen, Database, ShieldCheck, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import TopNav from '../components/TopNav.jsx'

function HomePage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <TopNav />
      <main>
        <section className="relative min-h-[calc(100vh-4rem)] overflow-hidden bg-slate-950 text-white">
          <img src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1800&q=88" alt="Students learning online" className="absolute inset-0 h-full w-full object-cover opacity-45" />
          <div className="relative mx-auto flex min-h-[calc(100vh-4rem)] max-w-7xl items-center px-5 py-16 sm:px-8">
            <div className="max-w-3xl">
              <p className="inline-flex rounded-md bg-white/10 px-3 py-2 text-sm font-bold text-cyan-100 ring-1 ring-white/20">Learn smarter with expert-led courses</p>
              <h1 className="mt-6 text-5xl font-black tracking-normal sm:text-6xl lg:text-7xl">LearnHub</h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-100">A polished online course marketplace for students to buy, study, and track progress while instructors and admins manage courses, lectures, users, and payments.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/courses" className="inline-flex h-12 items-center gap-2 rounded-md bg-cyan-400 px-5 text-sm font-black text-slate-950 hover:bg-cyan-300">View Courses <ArrowRight size={18} /></Link>
                <Link to="/login" className="inline-flex h-12 items-center gap-2 rounded-md border border-white/40 px-5 text-sm font-black text-white hover:bg-white hover:text-slate-950">Login</Link>
              </div>
            </div>
          </div>
        </section>
        <section className="mx-auto grid max-w-7xl gap-4 px-5 py-10 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
          {[
            [BookOpen, 'Course Library', 'Paid and free courses with structured lecture content.'],
            [Users, 'Role Dashboards', 'Student, instructor, and admin workflows.'],
            [Database, 'Order Records', 'Enrollments, receipts, and learning progress are stored.'],
            [ShieldCheck, 'Secure Access', 'Protected account, learning, and management modules.'],
          ].map(([Icon, title, text]) => (
            <article key={title} className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
              <Icon className="text-cyan-600" size={26} />
              <h2 className="mt-4 text-lg font-black">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
            </article>
          ))}
        </section>
      </main>
    </div>
  )
}

export default HomePage
