import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/shared/Navbar'
import { useAuth } from '../context/AuthContext'
import { registrationsApi, notificationsApi, teamsApi } from '../api'
import { Calendar, Bell, Users, ArrowRight, Search, Clock } from 'lucide-react'
import { format, isPast } from 'date-fns'

export default function ParticipantDashboard() {
  const { user } = useAuth()
  const [registrations, setRegistrations] = useState([])
  const [notifications, setNotifications] = useState([])
  const [teams, setTeams] = useState([])
  const [waitlist, setWaitlist] = useState([])

  useEffect(() => {
    registrationsApi.myRegistrations().then(r => setRegistrations(r.data))
    notificationsApi.list().then(r => setNotifications(r.data.filter(n => !n.is_read).slice(0, 4)))
    teamsApi.myTeams().then(r => setTeams(r.data))
    registrationsApi.myWaitlist().then(r => setWaitlist(r.data)).catch(() => {})
  }, [])

  const upcoming = registrations.filter(r => r.event?.start_date && !isPast(new Date(r.event.end_date)))
  const past = registrations.filter(r => r.event?.end_date && isPast(new Date(r.event.end_date)))

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?'

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Header */}
        <div className="card p-6 mb-8 bg-gradient-to-r from-brand-600 to-brand-800 border-0 text-white">
          <div className="flex items-center gap-4">
            {user?.avatar_url ? (
              <img src={user.avatar_url} alt={user.name} className="w-14 h-14 rounded-2xl object-cover ring-2 ring-white/30" />
            ) : (
              <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center text-white font-bold text-xl">
                {initials}
              </div>
            )}
            <div>
              <h1 className="text-xl font-bold">Welcome back, {user?.name?.split(' ')[0]}! 👋</h1>
              <p className="text-brand-200 text-sm mt-0.5">Here's your EventSphere overview</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 mt-5 pt-5 border-t border-white/20">
            <div className="text-center">
              <p className="text-2xl font-bold">{registrations.length}</p>
              <p className="text-brand-200 text-xs">Events Joined</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold">{teams.length}</p>
              <p className="text-brand-200 text-xs">Teams</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold">{notifications.length}</p>
              <p className="text-brand-200 text-xs">Unread</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Upcoming Events */}
          <div className="lg:col-span-2 card p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <Calendar size={17} className="text-brand-500" /> Upcoming Events
              </h2>
              <Link to="/events" className="text-sm text-brand-600 hover:underline flex items-center gap-1">
                Browse <ArrowRight size={13} />
              </Link>
            </div>
            <div className="space-y-3">
              {upcoming.slice(0, 5).map(reg => (
                <div key={reg.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 bg-brand-50 dark:bg-brand-900/30 rounded-xl flex items-center justify-center shrink-0">
                      <Calendar size={16} className="text-brand-600" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-sm text-gray-900 dark:text-gray-100 truncate">{reg.event?.title || `Event #${reg.event_id}`}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {reg.event?.start_date ? format(parseUTC(reg.event.start_date), 'MMM d, yyyy') : '—'}
                      </p>
                    </div>
                  </div>
                  <Link to={`/events/${reg.event_id}`} className="text-xs btn-secondary py-1.5 px-3 ml-2 shrink-0">View</Link>
                </div>
              ))}
              {upcoming.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-gray-400 text-sm">No upcoming events</p>
                  <Link to="/events" className="inline-flex items-center gap-1 mt-2 text-brand-600 text-sm hover:underline">
                    <Search size={14} /> Browse Events
                  </Link>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            {/* Notifications */}
            <div className="card p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  <Bell size={16} className="text-amber-500" /> Notifications
                </h2>
                <Link to="/notifications" className="text-xs text-brand-600 hover:underline">View all</Link>
              </div>
              <div className="space-y-2">
                {notifications.map(n => (
                  <div key={n.id} className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-xl">
                    <p className="font-medium text-xs text-gray-900 dark:text-gray-100">{n.title}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-2">{n.message}</p>
                  </div>
                ))}
                {notifications.length === 0 && <p className="text-center text-gray-400 text-xs py-3">All caught up!</p>}
              </div>
            </div>

            {/* Waitlist */}
            {waitlist.length > 0 && (
              <div className="card p-5">
                <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                  <Clock size={16} className="text-violet-500" /> Waitlists ({waitlist.length})
                </h2>
                <div className="space-y-2">
                  {waitlist.map(w => (
                    <div key={w.id} className="p-3 bg-violet-50 dark:bg-violet-900/20 rounded-xl">
                      <p className="text-xs font-medium text-gray-900 dark:text-gray-100">Event #{w.event_id}</p>
                      <p className="text-xs text-violet-600 dark:text-violet-400 mt-0.5">On waitlist</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Teams */}
            <div className="card p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  <Users size={16} className="text-emerald-500" /> My Teams
                </h2>
                <Link to="/teams" className="text-xs text-brand-600 hover:underline">View all</Link>
              </div>
              <div className="space-y-2">
                {teams.slice(0, 3).map(t => (
                  <div key={t.id} className="flex items-center gap-2 p-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                    <div className="w-8 h-8 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg flex items-center justify-center text-emerald-600 font-bold text-xs">
                      {t.name[0]?.toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{t.name}</p>
                      <p className="text-xs text-gray-500">{t.members?.length ?? 0} members</p>
                    </div>
                  </div>
                ))}
                {teams.length === 0 && <p className="text-center text-gray-400 text-xs py-3">No teams yet</p>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
