import { useState } from 'react'
import Navbar from '../components/shared/Navbar'
import { useAuth } from '../context/AuthContext'
import { authApi } from '../api'
import { User, Save, CheckCircle } from 'lucide-react'
import { format } from 'date-fns'

export default function ProfilePage() {
  const { user, updateUser } = useAuth()
  const [form, setForm] = useState({ name: user?.name || '', bio: user?.bio || '', avatar_url: user?.avatar_url || '' })
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await authApi.updateProfile(form)
      updateUser(res.data)
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to save')
    } finally { setLoading(false) }
  }

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?'

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-8">My Profile</h1>

        <div className="card p-6 mb-6">
          <div className="flex items-center gap-5 mb-6 pb-6 border-b border-gray-100 dark:border-gray-800">
            {form.avatar_url ? (
              <img src={form.avatar_url} alt={user?.name} className="w-20 h-20 rounded-2xl object-cover" />
            ) : (
              <div className="w-20 h-20 bg-gradient-to-br from-brand-500 to-brand-700 rounded-2xl flex items-center justify-center text-white font-bold text-2xl">
                {initials}
              </div>
            )}
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">{user?.name}</h2>
              <p className="text-gray-500 dark:text-gray-400 text-sm">{user?.email}</p>
              <span className={`inline-block mt-1.5 text-xs px-2.5 py-0.5 rounded-full font-medium capitalize ${
                user?.role === 'admin'
                  ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300'
                  : 'bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300'
              }`}>{user?.role}</span>
            </div>
          </div>

          {error && <div className="bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-xl px-4 py-3 text-sm mb-4">{error}</div>}
          {saved && (
            <div className="bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded-xl px-4 py-3 text-sm mb-4 flex items-center gap-2">
              <CheckCircle size={16} /> Profile saved successfully!
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Display Name</label>
              <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                className="input" placeholder="Your name" required />
            </div>
            <div>
              <label className="label">Bio</label>
              <textarea value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })}
                rows={3} className="input resize-none" placeholder="Tell us a bit about yourself…" />
            </div>
            <div>
              <label className="label">Avatar URL</label>
              <input value={form.avatar_url} onChange={e => setForm({ ...form, avatar_url: e.target.value })}
                className="input" placeholder="https://..." />
            </div>
            <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
              <Save size={15} /> {loading ? 'Saving…' : 'Save Changes'}
            </button>
          </form>
        </div>

        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Account Info</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500 dark:text-gray-400">Member since</span>
              <span className="text-gray-900 dark:text-gray-100 font-medium">{user?.created_at ? format(new Date(user.created_at), 'MMMM d, yyyy') : '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500 dark:text-gray-400">Account status</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-medium">Active</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
