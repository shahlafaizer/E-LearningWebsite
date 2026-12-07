import { BadgeDollarSign, BookOpen, CheckCircle2, Clock, Star, Trash2 } from 'lucide-react'
import { fileUrl } from '../api/api.js'

function CourseCard({ course, onStudy, onDelete, status, admin = false }) {
  const accessible = ['Paid', 'Free'].includes(status?.paymentStatus)
  const priceLabel = Number(course.price || 0) === 0 ? 'Free' : 'LKR ' + Number(course.price || 0).toLocaleString()
  const actionLabel = accessible ? 'Continue Learning' : Number(course.price || 0) === 0 ? 'Start Free Course' : 'Pay & Study'

  return (
    <article className="flex min-h-[390px] flex-col rounded-md border border-slate-200 bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-[4/3] overflow-hidden rounded border border-slate-200 bg-slate-100">
        <img src={fileUrl(course.image)} alt={course.title} className="h-full w-full object-cover" />
        {accessible && <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-1 text-xs font-black text-emerald-700 shadow-sm"><CheckCircle2 size={14} /> Enrolled</span>}
      </div>
      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="rounded bg-cyan-50 px-2 py-1 text-xs font-black text-cyan-800">{course.level}</span>
        <span className="inline-flex items-center gap-1 text-xs font-black text-amber-600"><Star size={14} /> {Number(course.rating || 0).toFixed(1)}</span>
      </div>
      <h3 className="mt-3 line-clamp-2 text-base font-black text-slate-950">{course.title}</h3>
      <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">{course.description}</p>
      <div className="mt-3 grid gap-1 text-xs font-medium text-slate-600">
        <p>Instructor: {course.instructorName}</p>
        <p>{course.category}</p>
        <p className="inline-flex items-center gap-1"><Clock size={14} /> {course.duration}</p>
        <p className="inline-flex items-center gap-1 text-sm font-black text-slate-950"><BadgeDollarSign size={15} /> {priceLabel}</p>
      </div>
      <div className="mt-auto grid gap-2 pt-4">
        {!admin && (
          <button type="button" className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-slate-950 px-4 text-sm font-bold text-white hover:bg-cyan-700" onClick={() => onStudy?.(course)}>
            <BookOpen size={16} /> {actionLabel}
          </button>
        )}
        {admin && <button type="button" className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-red-200 bg-red-50 px-4 text-sm font-bold text-red-700 hover:bg-red-100" onClick={() => onDelete?.(course)}><Trash2 size={16} /> Delete</button>}
      </div>
    </article>
  )
}

export default CourseCard
