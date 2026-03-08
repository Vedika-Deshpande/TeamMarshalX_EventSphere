import { useEffect, useState } from 'react'
import Navbar from '../components/shared/Navbar'
import { adminApi } from '../api'
import { format } from 'date-fns'
import { Search, Users } from 'lucide-react'

export default function AdminUsersPage() {
  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')

  useEffect(() => { adminApi.users().then(r => setUsers(r.data)) }, [])

  const filtered = users.filter(u => {
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
    const matchRole = roleFilter === 'all' || u.role === roleFilter
    return matchSearch && matchRole
  })

  const initials = (name) => name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?'

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Users size={22} className="text-brand-600" /> Users
          </h1>
          <span className="text-sm text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-full">{filtered.length} users</span>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="relative flex-1 max-w-sm">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search users…" className="input pl-9" />
          </div>
          <div className="flex gap-2">
            {['all', 'admin', 'participant'].map(r => (
              <button key={r} onClick={() => setRoleFilter(r)}
                className={`text-sm px-4 py-2 rounded-xl border font-medium capitalize transition-all ${
                  roleFilter === r ? 'bg-brand-600 text-white border-brand-600' : 'btn-secondary'
                }`}>{r}</button>
            ))}
          </div>
        </div>

        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
              <tr>
                <th className="text-left px-6 py-3.5 text-gray-500 dark:text-gray-400 font-medium">User</th>
                <th className="text-left px-6 py-3.5 text-gray-500 dark:text-gray-400 font-medium hidden sm:table-cell">Role</th>
                <th className="text-left px-6 py-3.5 text-gray-500 dark:text-gray-400 font-medium hidden md:table-cell">Joined</th>
                <th className="text-left px-6 py-3.5 text-gray-500 dark:text-gray-400 font-medium hidden sm:table-cell">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
              {filtered.map(u => (
                <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                  <td className="px-6 py-3.5">
                    <div className="flex items-center gap-3">
                      {u.avatar_url ? (
                        <img src={u.avatar_url} alt={u.name} className="w-9 h-9 rounded-xl object-cover" />
                      ) : (
                        <div className="w-9 h-9 bg-brand-100 dark:bg-brand-900/40 rounded-xl flex items-center justify-center text-brand-600 dark:text-brand-300 font-bold text-xs">
                          {initials(u.name)}
                        </div>
                      )}
                      <div>
                        <p className="font-medium text-gray-900 dark:text-gray-100">{u.name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-3.5 hidden sm:table-cell">
                    <span className={`capitalize text-xs px-2.5 py-1 rounded-full font-medium ${
                      u.role === 'admin' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300' : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                    }`}>{u.role}</span>
                  </td>
                  <td className="px-6 py-3.5 text-gray-500 dark:text-gray-400 hidden md:table-cell">{format(new Date(u.created_at), 'MMM d, yyyy')}</td>
                  <td className="px-6 py-3.5 hidden sm:table-cell">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                      u.is_active ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300' : 'bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400'
                    }`}>{u.is_active ? 'Active' : 'Inactive'}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <p className="text-center text-gray-400 py-10">No users found</p>}
        </div>
      </div>
    </div>
  )
}
