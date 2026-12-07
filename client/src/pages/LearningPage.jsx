import { BookMarked, CheckCircle2, Download, ExternalLink, FileText, FileVideo, PlayCircle, ReceiptText, RotateCcw } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api, fileUrl } from '../api/api.js'
import TopNav from '../components/TopNav.jsx'
import { useAuth } from '../store/AuthContext.jsx'

function LearningPage() {
  const { enrollmentId } = useParams()
  const { user } = useAuth()
  const [enrollment, setEnrollment] = useState(null)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    api.myEnrollments(user)
      .then((items) => {
        const found = items.find((item) => item._id === enrollmentId)
        if (!found) setMessage('Learning access not found for this course')
        setEnrollment(found || null)
      })
      .catch((error) => setMessage(error.message))
  }, [enrollmentId, user])

  const course = enrollment?.course
  const accessReady = ['Paid', 'Free'].includes(enrollment?.paymentStatus)
  const lessons = course?.lessons || []
  const resources = course?.resources || []

  const updateProgress = async (progress) => {
    setLoading(true)
    setMessage('')
    try {
      const updated = await api.updateProgress(enrollment._id, progress, user)
      setEnrollment({ ...enrollment, ...updated })
      setMessage('Progress updated')
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <TopNav />
      <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
        {message && <p className="mb-5 rounded-md border border-cyan-200 bg-cyan-50 px-4 py-3 text-sm font-bold text-cyan-800">{message}</p>}
        {!course && (
          <section className="rounded-md border border-slate-200 bg-white p-6 shadow-sm">
            <h1 className="text-2xl font-black">Course Not Available</h1>
            <Link to="/courses" className="mt-5 inline-flex h-11 items-center rounded-md bg-slate-950 px-4 text-sm font-black text-white hover:bg-cyan-700">Back to Courses</Link>
          </section>
        )}
        {course && !accessReady && (
          <section className="rounded-md border border-amber-200 bg-amber-50 p-6">
            <h1 className="text-2xl font-black text-amber-900">Payment Pending</h1>
            <p className="mt-2 text-sm font-bold text-amber-800">Complete payment before opening course lessons and PDF files.</p>
            <Link to="/courses" className="mt-5 inline-flex h-11 items-center rounded-md bg-slate-950 px-4 text-sm font-black text-white hover:bg-cyan-700">Go to Checkout</Link>
          </section>
        )}
        {course && accessReady && (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
            <section className="rounded-md border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div>
                  <p className="inline-flex items-center gap-2 rounded bg-emerald-50 px-3 py-2 text-sm font-black text-emerald-700"><CheckCircle2 size={16} /> Access Active</p>
                  <h1 className="mt-4 text-3xl font-black tracking-normal">{course.title}</h1>
                  <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600">{course.description}</p>
                </div>
                <div className="rounded-md border border-slate-200 bg-slate-50 p-4 text-sm">
                  <p className="font-black text-slate-950">{lessons.length} Lessons</p>
                  <p className="mt-1 font-bold text-slate-500">{resources.length} PDF Resources</p>
                </div>
              </div>

              <div className="mt-6 h-3 overflow-hidden rounded bg-slate-100">
                <div className="h-full bg-cyan-500" style={{ width: (enrollment.progress || 0) + '%' }} />
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm">
                <p className="font-black">{enrollment.progress || 0}% complete</p>
                <div className="flex flex-wrap gap-2">
                  <button disabled={loading} onClick={() => updateProgress(Math.min(100, (enrollment.progress || 0) + 25))} className="inline-flex h-10 items-center gap-2 rounded-md border border-slate-300 px-3 font-black hover:bg-slate-100 disabled:text-slate-400"><PlayCircle size={16} /> Continue</button>
                  <button disabled={loading} onClick={() => updateProgress(100)} className="inline-flex h-10 items-center gap-2 rounded-md bg-slate-950 px-3 font-black text-white hover:bg-cyan-700 disabled:bg-slate-400"><CheckCircle2 size={16} /> Complete</button>
                  <button disabled={loading} onClick={() => updateProgress(0)} className="grid h-10 w-10 place-items-center rounded-md border border-slate-300 hover:bg-slate-100 disabled:text-slate-400" aria-label="Reset progress"><RotateCcw size={16} /></button>
                </div>
              </div>

              <div className="mt-8">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-xl font-black">Course Contents</h2>
                  <span className="rounded bg-cyan-50 px-3 py-1 text-xs font-black text-cyan-700">Selected Course Files</span>
                </div>
                <div className="mt-4 grid gap-3">
                  {lessons.map((lesson, index) => {
                    const isPdf = lesson.fileType === 'pdf' || lesson.fileUrl?.toLowerCase().endsWith('.pdf')
                    const FileIcon = isPdf ? FileText : FileVideo
                    return (
                      <article key={lesson._id || lesson.title} className="flex flex-col gap-3 rounded-md border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex gap-3">
                          <span className="mt-1 grid h-10 w-10 shrink-0 place-items-center rounded-md bg-slate-100 text-slate-700">
                            <FileIcon size={18} />
                          </span>
                          <div>
                            <p className="text-xs font-black uppercase tracking-normal text-cyan-700">Lesson {index + 1}</p>
                            <h3 className="mt-1 font-black">{lesson.title}</h3>
                            <p className="mt-1 text-sm leading-6 text-slate-600">{lesson.description || 'Course material'}</p>
                            <p className="mt-2 text-xs font-black text-slate-500">{lesson.duration}</p>
                          </div>
                        </div>
                        {lesson.fileUrl
                          ? <a href={fileUrl(lesson.fileUrl)} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-slate-300 px-3 text-sm font-black hover:bg-slate-100"><ExternalLink size={16} /> {isPdf ? 'Open PDF' : 'Open'}</a>
                          : <span className="inline-flex h-10 items-center justify-center rounded-md bg-slate-100 px-3 text-sm font-black text-slate-600">{lesson.duration}</span>}
                      </article>
                    )
                  })}
                  {!lessons.length && <p className="rounded-md border border-slate-200 p-4 text-sm font-bold text-slate-500">No lessons added yet.</p>}
                </div>
              </div>
            </section>

            <aside className="grid gap-5 self-start">
              <section className="rounded-md border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="inline-flex items-center gap-2 text-xl font-black"><BookMarked size={20} /> Course Files</h2>
                <div className="mt-4 grid gap-3">
                  {resources.map((resource) => (
                    <a key={resource._id || resource.title} href={fileUrl(resource.fileUrl)} target="_blank" rel="noreferrer" className="rounded-md border border-slate-200 p-4 hover:border-cyan-300 hover:bg-cyan-50">
                      <p className="inline-flex items-center gap-2 text-sm font-black text-slate-950"><Download size={16} /> {resource.title}</p>
                      <p className="mt-2 text-xs font-black uppercase tracking-normal text-cyan-700">{resource.category || 'Course Material'}</p>
                      <p className="mt-1 text-sm leading-6 text-slate-600">{resource.description}</p>
                    </a>
                  ))}
                  {!resources.length && <p className="rounded-md border border-slate-200 p-4 text-sm font-bold text-slate-500">No PDF resources added yet.</p>}
                </div>
              </section>

              <section className="rounded-md border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="inline-flex items-center gap-2 text-xl font-black"><ReceiptText size={20} /> Payment Receipt</h2>
                <div className="mt-4 grid gap-3 text-sm text-slate-700">
                  <p><span className="font-black">Status:</span> {enrollment.paymentStatus}</p>
                  <p><span className="font-black">Receipt:</span> {enrollment.receiptNumber || 'Free course'}</p>
                  <p><span className="font-black">Amount:</span> {enrollment.currency || 'LKR'} {Number(enrollment.amountPaid || 0).toLocaleString()}</p>
                  <p><span className="font-black">Method:</span> {enrollment.paymentMethod || 'Free'}</p>
                  {enrollment.transactionId && <p><span className="font-black">Transaction:</span> {enrollment.transactionId}</p>}
                  {enrollment.cardLast4 && <p><span className="font-black">Card:</span> **** {enrollment.cardLast4}</p>}
                </div>
              </section>
            </aside>
          </div>
        )}
      </main>
    </div>
  )
}

export default LearningPage
