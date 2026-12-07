import { FileVideo, PlusCircle, Trash2, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { api, fileUrl } from '../api/api.js'
import AdminLayout from '../components/AdminLayout.jsx'
import { useAuth } from '../store/AuthContext.jsx'

function AdminLecturesPage() {
  const { user } = useAuth()
  const [courses, setCourses] = useState([])
  const [selectedId, setSelectedId] = useState('')
  const [form, setForm] = useState({ title: '', description: '', file: null })
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const selected = useMemo(() => courses.find((course) => course._id === selectedId), [courses, selectedId])
  const load = () => api.courses().then((data) => {
    setCourses(data)
    if (!selectedId && data[0]) setSelectedId(data[0]._id)
  }).catch((error) => setMessage(error.message))

  useEffect(() => { load() }, [])

  const addLecture = async (event) => {
    event.preventDefault()
    if (!selected) return setMessage('Please select a course')
    setLoading(true)
    setMessage('')
    try {
      const data = new FormData()
      data.append('title', form.title)
      data.append('description', form.description)
      if (form.file) data.append('file', form.file)
      await api.addLecture(selected._id, data, user)
      setForm({ title: '', description: '', file: null })
      event.target.reset()
      setMessage('Lecture added successfully')
      load()
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  const deleteLecture = async (lectureId) => {
    try {
      await api.deleteLecture(selected._id, lectureId, user)
      setMessage('Lecture deleted')
      load()
    } catch (error) {
      setMessage(error.message)
    }
  }

  return (
    <AdminLayout title="Lecture Manager" action={<button type="button" onClick={() => setSelectedId('')} className="inline-flex h-10 items-center gap-2 rounded-md border border-slate-300 px-5 text-sm font-black hover:bg-slate-100"><X size={16} /> Clear</button>}>
      {message && <p className="mb-4 rounded-md border border-cyan-200 bg-cyan-50 px-4 py-3 text-sm font-bold text-cyan-800">{message}</p>}
      <div className="grid gap-7 xl:grid-cols-[1fr_420px]">
        <section>
          <div className="mb-5 max-w-md">
            <label className="grid gap-2 text-sm font-bold text-slate-700">Course
              <select value={selectedId} onChange={(event) => setSelectedId(event.target.value)} className="h-11 rounded-md border border-slate-300 px-3 outline-none focus:border-cyan-500">
                <option value="">Select course</option>
                {courses.map((course) => <option key={course._id} value={course._id}>{course.title}</option>)}
              </select>
            </label>
          </div>
          <div className="min-h-[360px] rounded-md border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-xl font-black">{selected?.title || 'No course selected'}</h2>
            <div className="mt-5 grid gap-3">
              {selected?.lessons?.map((lecture) => (
                <article key={lecture._id} className="flex flex-col gap-3 rounded-md border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="font-black">{lecture.title}</h3>
                    <p className="mt-1 text-sm text-slate-600">{lecture.description || 'No description'}</p>
                    {lecture.fileUrl && <a href={fileUrl(lecture.fileUrl)} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-2 text-sm font-black text-cyan-700"><FileVideo size={16} /> Open file</a>}
                  </div>
                  <button type="button" onClick={() => deleteLecture(lecture._id)} className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-red-200 bg-red-50 px-3 text-sm font-black text-red-700 hover:bg-red-100"><Trash2 size={16} /> Delete</button>
                </article>
              ))}
              {selected && !selected.lessons?.length && <p className="pt-10 text-sm font-bold text-slate-500">No lectures yet.</p>}
            </div>
          </div>
        </section>
        <aside>
          <div className="rounded-md border border-slate-300 bg-white p-5 shadow-sm">
            <h2 className="text-center text-xl font-black">Add Lecture</h2>
            <form onSubmit={addLecture} className="mt-5 grid gap-4">
              <label className="grid gap-2 text-sm font-bold text-slate-700">Title
                <input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required className="h-10 rounded-md border border-slate-300 px-3 outline-none focus:border-cyan-500" />
              </label>
              <label className="grid gap-2 text-sm font-bold text-slate-700">Description
                <input value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className="h-10 rounded-md border border-slate-300 px-3 outline-none focus:border-cyan-500" />
              </label>
              <label className="grid gap-2 text-sm font-bold text-slate-700">Video / File
                <input onChange={(event) => setForm({ ...form, file: event.target.files?.[0] || null })} type="file" className="rounded-md border border-slate-300 p-2 text-sm file:mr-3 file:rounded file:border-0 file:bg-slate-950 file:px-3 file:py-2 file:text-sm file:font-bold file:text-white" />
              </label>
              <button disabled={loading} className="inline-flex h-11 w-28 items-center justify-center gap-2 rounded-md border border-slate-950 bg-white px-4 text-sm font-black text-slate-950 hover:bg-slate-950 hover:text-white disabled:border-slate-300 disabled:text-slate-400"><PlusCircle size={17} /> {loading ? '...' : 'Add'}</button>
            </form>
          </div>
          <p className="mt-5 text-sm font-bold text-slate-600">{selected?.lessons?.length ? selected.lessons.length + ' lectures available' : 'No lectures yet.'}</p>
        </aside>
      </div>
    </AdminLayout>
  )
}

export default AdminLecturesPage
