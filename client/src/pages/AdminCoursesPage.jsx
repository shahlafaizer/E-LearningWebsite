import { PlusCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api } from '../api/api.js'
import AdminLayout from '../components/AdminLayout.jsx'
import CourseCard from '../components/CourseCard.jsx'
import { useAuth } from '../store/AuthContext.jsx'

const emptyForm = { title: '', description: '', category: '', price: '', duration: '', level: 'Beginner', thumbnail: null }

function AdminCoursesPage() {
  const { user } = useAuth()
  const [courses, setCourses] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const load = () => api.courses().then(setCourses).catch((error) => setMessage(error.message))
  useEffect(() => { load() }, [])

  const submit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setMessage('')
    try {
      const data = new FormData()
      Object.entries(form).forEach(([key, value]) => {
        if (value !== null && value !== '') data.append(key, value)
      })
      await api.createCourse(data, user)
      setForm(emptyForm)
      event.target.reset()
      setMessage('Course added successfully')
      load()
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  const remove = async (course) => {
    try {
      await api.deleteCourse(course._id, user)
      setMessage('Course deleted')
      load()
    } catch (error) {
      setMessage(error.message)
    }
  }

  return (
    <AdminLayout title="Course Catalog">
      {message && <p className="mb-4 rounded-md border border-cyan-200 bg-cyan-50 px-4 py-3 text-sm font-bold text-cyan-800">{message}</p>}
      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <section className="grid auto-rows-fr gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => <CourseCard key={course._id} course={course} admin onDelete={remove} />)}
        </section>
        <aside className="rounded-md border border-slate-300 bg-white p-5 shadow-sm">
          <h2 className="text-center text-xl font-black">Add Course</h2>
          <form onSubmit={submit} className="mt-5 grid gap-4">
            <label className="grid gap-2 text-sm font-bold text-slate-700">Title
              <input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required className="h-10 rounded-md border border-slate-300 px-3 outline-none focus:border-cyan-500" />
            </label>
            <label className="grid gap-2 text-sm font-bold text-slate-700">Description
              <input value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} required className="h-10 rounded-md border border-slate-300 px-3 outline-none focus:border-cyan-500" />
            </label>
            <label className="grid gap-2 text-sm font-bold text-slate-700">Category
              <select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} required className="h-10 rounded-md border border-slate-300 px-3 outline-none focus:border-cyan-500">
                <option value="">Select Category</option>
                <option>Backend Development</option>
                <option>Full Stack Development</option>
                <option>MERN Stack</option>
                <option>Design</option>
              </select>
            </label>
            <label className="grid gap-2 text-sm font-bold text-slate-700">Level
              <select value={form.level} onChange={(event) => setForm({ ...form, level: event.target.value })} className="h-10 rounded-md border border-slate-300 px-3 outline-none focus:border-cyan-500">
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
            </label>
            <label className="grid gap-2 text-sm font-bold text-slate-700">Price
              <input value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} type="number" min="0" required className="h-10 rounded-md border border-slate-300 px-3 outline-none focus:border-cyan-500" />
            </label>
            <label className="grid gap-2 text-sm font-bold text-slate-700">Duration
              <input value={form.duration} onChange={(event) => setForm({ ...form, duration: event.target.value })} required className="h-10 rounded-md border border-slate-300 px-3 outline-none focus:border-cyan-500" />
            </label>
            <label className="grid gap-2 text-sm font-bold text-slate-700">Thumbnail
              <input onChange={(event) => setForm({ ...form, thumbnail: event.target.files?.[0] || null })} type="file" accept="image/*" required className="rounded-md border border-slate-300 p-2 text-sm file:mr-3 file:rounded file:border-0 file:bg-slate-950 file:px-3 file:py-2 file:text-sm file:font-bold file:text-white" />
            </label>
            <button disabled={loading} className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-slate-950 bg-white px-4 text-sm font-black text-slate-950 hover:bg-slate-950 hover:text-white disabled:border-slate-300 disabled:text-slate-400"><PlusCircle size={17} /> {loading ? 'Adding...' : 'Add'}</button>
          </form>
        </aside>
      </div>
    </AdminLayout>
  )
}

export default AdminCoursesPage
