import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/shared/Navbar'
import { adminApi, eventsApi } from '../api'
import { Calendar, Users, CheckSquare, TrendingUp, Plus, BarChart2, ArrowRight } from 'lucide-react'
import { format, parseISO } from 'date-fns'

function parseUTC(str) {
  if (!str) return new Date()
  const normalized = /[Z+-]d*$/.test(str) ? str : str + 'Z'
  return parseISO(normalized)
}

function StatCard({ label, value, icon: Icon, color, sub }) {
  return (
    <div className="card p-6 flex items-center gap-4 hover:shadow-md transition-shadow">
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${color}`}>
        <Icon size={22} className="text-white" />
      </div>
      <div className="min-w-0">
        <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
        <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}

const statusConfig = {
  upcoming: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  ongoing: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  completed: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
  cancelled: 'bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400',
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [recentEvents, setRecentEvents] = useState([])

  useEffect(() => {
    adminApi.stats().then(r => setStats(r.data))
    eventsApi.list().then(r => setRecentEvents(r.data.slice(0, 6)))
  }, [])

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{format(new Date(), 'EEEE, MMMM d yyyy')}</p>
          </div>
          <Link to="/admin/events" className="btn-primary flex items-center gap-2 text-sm">
            <Plus size={16} /> New Event
          </Link>
        </div>

        {stats && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatCard label="Total Events" value={stats.total_events} icon={Calendar} color="bg-brand-600" />
            <StatCard label="Upcoming Events" value={stats.upcoming_events} icon={TrendingUp} color="bg-blue-500" />
            <StatCard label="Total Users" value={stats.total_users} icon={Users} color="bg-emerald-500" />
            <StatCard label="Total Check-ins" value={stats.total_checkins} icon={CheckSquare} color="bg-amber-500" sub={`of ${stats.total_registrations} registered`} />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 card p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-semibold text-gray-900 dark:text-white">Recent Events</h2>
              <Link to="/admin/events" className="text-sm text-brand-600 hover:underline flex items-center gap-1">
                View all <ArrowRight size={13} />
              </Link>
            </div>
            <div className="space-y-2">
              {recentEvents.map(e => (
                <div key={e.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-gray-900 dark:text-gray-100 truncate">{e.title}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{format(parseUTC(e.start_date), 'MMM d, yyyy')}</p>
                  </div>
                  <div className="flex items-center gap-3 ml-4 shrink-0">
                    <span className="text-xs text-gray-500 dark:text-gray-400">{e.registration_count}/{e.capacity}</span>
                    <span className={`capitalize text-xs px-2.5 py-1 rounded-full font-medium ${statusConfig[e.status]}`}>{e.status}</span>
                    <Link to={`/admin/events/${e.id}`} className="text-brand-600 hover:text-brand-700 text-xs font-medium">Manage</Link>
                  </div>
                </div>
              ))}
              {recentEvents.length === 0 && <p className="text-center text-gray-400 py-8">No events yet</p>}
            </div>
          </div>

          <div className="card p-6">
            <h2 className="font-semibold text-gray-900 dark:text-white mb-5">Quick Actions</h2>
            <div className="space-y-2">
              {[
                { to: '/admin/events', label: 'Manage Events', icon: Calendar, color: 'bg-brand-50 text-brand-600 dark:bg-brand-900/30' },
                { to: '/admin/users', label: 'View Users', icon: Users, color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30' },
                { to: '/admin/analytics', label: 'Analytics', icon: BarChart2, color: 'bg-amber-50 text-amber-600 dark:bg-amber-900/30' },
              ].map(({ to, label, icon: Icon, color }) => (
                <Link key={to} to={to} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors group">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${color}`}>
                    <Icon size={17} />
                  </div>
                  <span className="font-medium text-sm text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white">{label}</span>
                  <ArrowRight size={14} className="ml-auto text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
