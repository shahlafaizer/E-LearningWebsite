import TopNav from '../components/TopNav.jsx'

function AboutPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <TopNav />
      <main className="mx-auto max-w-5xl px-5 py-12 sm:px-8">
        <section className="rounded-md border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-4xl font-black">About LearnHub</h1>
          <p className="mt-5 text-lg leading-8 text-slate-700">LearnHub is a modern e-learning marketplace with secure authentication, role-based dashboards, course management, lecture delivery, checkout, enrollments, progress tracking, and payment reports.</p>
        </section>
      </main>
    </div>
  )
}

export default AboutPage
