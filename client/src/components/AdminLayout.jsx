import AdminSidebar from './AdminSidebar.jsx'
import TopNav from './TopNav.jsx'

function AdminLayout({ title, children, action }) {
  return (
    <div className="min-h-screen bg-white text-slate-950">
      <TopNav />
      <main className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-[1540px] flex-col border-x border-slate-200 lg:flex-row">
        <AdminSidebar />
        <section className="min-w-0 flex-1 p-5 sm:p-7 lg:p-8">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h1 className="text-2xl font-black tracking-normal text-slate-950 sm:text-3xl">{title}</h1>
            {action}
          </div>
          {children}
        </section>
      </main>
    </div>
  )
}

export default AdminLayout