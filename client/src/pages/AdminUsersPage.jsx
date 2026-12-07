import { ShieldCheck, Trash2, UserCheck, UserX } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api } from '../api/api.js'
import AdminLayout from '../components/AdminLayout.jsx'
import { useAuth } from '../store/AuthContext.jsx'

function AdminUsersPage() {
  const { user } = useAuth()
  const [users, setUsers] = useState([])
  const [message, setMessage] = useState('')

  const load = () => api.users(user).then(setUsers).catch((error) => setMessage(error.message))
  useEffect(() => { load() }, [])

  const update = async (id, payload) => {
    try {
      await api.updateUser(id, payload, user)
      setMessage('User updated')
      load()
    } catch (error) {
      setMessage(error.message)
    }
  }

  const remove = async (id) => {
    try {
      await api.deleteUser(id, user)
      setMessage('User deleted')
      load()
    } catch (error) {
      setMessage(error.message)
    }
  }

  return (
    <AdminLayout title="Users Management">
      {message && <p className="mb-4 rounded-md border border-cyan-200 bg-cyan-50 px-4 py-3 text-sm font-bold text-cyan-800">{message}</p>}
      <div className="overflow-x-auto rounded-md border border-slate-300 bg-white shadow-sm">
        <table className="w-full min-w-[720px] border-collapse text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-normal text-slate-600">
            <tr><th className="border border-slate-300 px-5 py-4">Email</th><th className="border border-slate-300 px-5 py-4">Role</th><th className="border border-slate-300 px-5 py-4">Status</th><th className="border border-slate-300 px-5 py-4">Update Role</th></tr>
          </thead>
          <tbody>
            {users.map((item) => (
              <tr key={item._id} className="hover:bg-slate-50">
                <td className="border border-slate-300 px-5 py-4"><p className="font-black text-slate-950">{item.email}</p><p className="text-xs text-slate-500">{item.name}</p></td>
                <td className="border border-slate-300 px-5 py-4"><span className="rounded-md bg-slate-100 px-3 py-1 text-xs font-black capitalize text-slate-700">{item.role}</span></td>
                <td className="border border-slate-300 px-5 py-4"><span className={'rounded-md px-3 py-1 text-xs font-black ' + (item.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700')}>{item.status}</span></td>
                <td className="border border-slate-300 px-5 py-4">
                  <div className="flex flex-wrap gap-2">
                    <select value={item.role} onChange={(event) => update(item._id, { role: event.target.value })} className="h-10 rounded-md border border-slate-300 px-2 text-sm font-bold outline-none focus:border-cyan-500">
                      <option value="student">student</option>
                      <option value="instructor">instructor</option>
                      <option value="admin">admin</option>
                    </select>
                    <button type="button" onClick={() => update(item._id, { status: item.status === 'Blocked' ? 'Active' : 'Blocked' })} className="inline-flex h-10 items-center gap-1 rounded-md border border-slate-300 px-3 text-xs font-black hover:bg-slate-100">{item.status === 'Blocked' ? <UserCheck size={15} /> : <UserX size={15} />} Status</button>
                    <button type="button" onClick={() => update(item._id, { role: item.role === 'admin' ? 'student' : 'admin' })} className="inline-flex h-10 items-center gap-1 rounded-md border border-cyan-200 bg-cyan-50 px-3 text-xs font-black text-cyan-800 hover:bg-cyan-100"><ShieldCheck size={15} /> Update Role</button>
                    {item.email !== user.email && <button type="button" onClick={() => remove(item._id)} className="inline-flex h-10 items-center gap-1 rounded-md border border-red-200 bg-red-50 px-3 text-xs font-black text-red-700 hover:bg-red-100"><Trash2 size={15} /> Delete</button>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  )
}

export default AdminUsersPage