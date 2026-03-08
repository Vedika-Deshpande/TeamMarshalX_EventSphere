import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/shared/Navbar'
import { eventsApi } from '../api'
import { Plus, Edit, Trash2, X, Search } from 'lucide-react'
import { format, parseISO } from 'date-fns'

function parseUTC(str) {
  if (!str) return new Date()
  const normalized = /[Z+-]d*$/.test(str) ? str : str + 'Z'
  return parseISO(normalized)
}

const CATEGORIES = ['Technology', 'Business', 'Arts', 'Sports', 'Education', 'Other']

const statusConfig = {
  upcoming: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  ongoing: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  completed: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
  cancelled: 'bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400',
}

function EventModal({ event, onClose, onSave }) {
  const [form, setForm] = useState(event ? {
    title: event.title, description: event.description || '', venue: event.venue || '',
    start_date: event.start_date?.slice(0, 16) || '', end_date: event.end_date?.slice(0, 16) || '',
    capacity: event.capacity, allow_teams: event.allow_teams, max_team_size: event.max_team_size,
    status: event.status, category: event.category || '', cover_image_url: event.cover_image_url || '',
    enable_waitlist: event.enable_waitlist || false,
  } : {
    title: '', description: '', venue: '', start_date: '', end_date: '',
    capacity: 100, allow_teams: true, max_team_size: 5, category: '', cover_image_url: '', enable_waitlist: false,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const payload = { ...form, start_date: new Date(form.start_date).toISOString(), end_date: new Date(form.end_date).toISOString() }
      if (!payload.category) delete payload.category
      if (!payload.cover_image_url) delete payload.cover_image_url
      if (event) await eventsApi.update(event.id, payload)
      else await eventsApi.create(payload)
      onSave()
    } catch (err) { setError(err.response?.data?.detail || 'Error saving event') }
    finally { setLoading(false) }
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 px-4">
      <div className="card w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-800">
          <h2 className="font-bold text-lg text-gray-900 dark:text-white">{event ? 'Edit Event' : 'Create Event'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
            <X size={18} />
          </button>
        </div>
        {error && <div className="mx-5 mt-4 bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 text-sm px-3 py-2 rounded-xl">{error}</div>}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="label">Title *</label>
            <input required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="input" />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
              rows={3} className="input resize-none" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Venue</label>
              <input value={form.venue} onChange={e => setForm({ ...form, venue: e.target.value })} className="input" />
            </div>
            <div>
              <label className="label">Category</label>
              <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="input">
                <option value="">None</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Start Date *</label>
              <input type="datetime-local" required value={form.start_date} onChange={e => setForm({ ...form, start_date: e.target.value })} className="input" />
            </div>
            <div>
              <label className="label">End Date *</label>
              <input type="datetime-local" required value={form.end_date} onChange={e => setForm({ ...form, end_date: e.target.value })} className="input" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Capacity</label>
              <input type="number" min={1} value={form.capacity} onChange={e => setForm({ ...form, capacity: parseInt(e.target.value) })} className="input" />
            </div>
            <div>
              <label className="label">Max Team Size</label>
              <input type="number" min={1} value={form.max_team_size} onChange={e => setForm({ ...form, max_team_size: parseInt(e.target.value) })} className="input" />
            </div>
          </div>
          <div>
            <label className="label">Cover Image URL</label>
            <input value={form.cover_image_url} onChange={e => setForm({ ...form, cover_image_url: e.target.value })} className="input" placeholder="https://..." />
          </div>
          {event && (
            <div>
              <label className="label">Status</label>
              <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className="input">
                <option value="upcoming">Upcoming</option>
                <option value="ongoing">Ongoing</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          )}
          <div className="space-y-2">
            <label className="flex items-center gap-2.5 text-sm cursor-pointer">
              <input type="checkbox" checked={form.allow_teams} onChange={e => setForm({ ...form, allow_teams: e.target.checked })} className="rounded" />
              <span className="text-gray-700 dark:text-gray-300">Allow team registration</span>
            </label>
            <label className="flex items-center gap-2.5 text-sm cursor-pointer">
              <input type="checkbox" checked={form.enable_waitlist} onChange={e => setForm({ ...form, enable_waitlist: e.target.checked })} className="rounded" />
              <span className="text-gray-700 dark:text-gray-300">Enable waitlist when full</span>
            </label>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1">
              {loading ? 'Saving…' : event ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function AdminEventsPage() {
  const [events, setEvents] = useState([])
  const [modal, setModal] = useState(null)
  const [search, setSearch] = useState('')

  const load = () => eventsApi.list().then(r => setEvents(r.data))
  useEffect(() => { load() }, [])

  const handleDelete = async (id) => {
    if (!confirm('Delete this event?')) return
    await eventsApi.delete(id)
    load()
  }

  const filtered = events.filter(e =>
    e.title.toLowerCase().includes(search.toLowerCase()) ||
    (e.venue || '').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      {modal !== null && (
        <EventModal event={modal === 'create' ? null : modal} onClose={() => setModal(null)} onSave={() => { setModal(null); load() }} />
      )}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Manage Events</h1>
          <button onClick={() => setModal('create')} className="btn-primary flex items-center gap-2 text-sm">
            <Plus size={16} /> New Event
          </button>
        </div>

        <div className="relative mb-4 max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search events…" className="input pl-9" />
        </div>

        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
              <tr>
                <th className="text-left px-6 py-3.5 text-gray-500 dark:text-gray-400 font-medium">Event</th>
                <th className="text-left px-6 py-3.5 text-gray-500 dark:text-gray-400 font-medium hidden sm:table-cell">Date</th>
                <th className="text-left px-6 py-3.5 text-gray-500 dark:text-gray-400 font-medium hidden md:table-cell">Status</th>
                <th className="text-left px-6 py-3.5 text-gray-500 dark:text-gray-400 font-medium hidden md:table-cell">Fill</th>
                <th className="text-right px-6 py-3.5 text-gray-500 dark:text-gray-400 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
              {filtered.map(e => (
                <tr key={e.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-medium text-gray-900 dark:text-gray-100">{e.title}</p>
                    {e.venue && <p className="text-xs text-gray-400 mt-0.5">{e.venue}</p>}
                    {e.category && <span className="text-xs text-brand-600 dark:text-brand-400">{e.category}</span>}
                  </td>
                  <td className="px-6 py-4 text-gray-500 dark:text-gray-400 hidden sm:table-cell">{format(parseUTC(e.start_date), 'MMM d, yyyy')}</td>
                  <td className="px-6 py-4 hidden md:table-cell">
                    <span className={`capitalize text-xs px-2.5 py-1 rounded-full font-medium ${statusConfig[e.status]}`}>{e.status}</span>
                  </td>
                  <td className="px-6 py-4 text-gray-500 dark:text-gray-400 hidden md:table-cell">
                    {e.registration_count} / {e.capacity}
                    <div className="w-16 bg-gray-100 dark:bg-gray-700 rounded-full h-1 mt-1">
                      <div className="h-1 rounded-full bg-brand-500" style={{ width: `${Math.min(100, (e.registration_count / e.capacity) * 100)}%` }} />
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <Link to={`/admin/events/${e.id}`} className="text-xs text-brand-600 dark:text-brand-400 hover:underline font-medium">View</Link>
                      <button onClick={() => setModal(e)} className="p-1.5 text-gray-400 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-900/30 rounded-lg transition-colors">
                        <Edit size={14} />
                      </button>
                      <button onClick={() => handleDelete(e.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <p className="text-center text-gray-400 py-12">No events found</p>}
        </div>
      </div>
    </div>
  )
}
