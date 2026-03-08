import { useEffect, useState } from 'react'
import Navbar from '../components/shared/Navbar'
import { notificationsApi } from '../api'
import { Bell, CheckCheck, Check } from 'lucide-react'
import { format, formatDistanceToNow, parseISO } from 'date-fns'

// Safely parse a timestamp string as UTC, even if the backend omits the 'Z'
function parseUTC(str) {
  if (!str) return new Date()
  // If string already has timezone info (+HH:mm or Z), parseISO handles it.
  // If not (SQLite often omits 'Z'), append 'Z' to force UTC interpretation.
  const normalized = /[Z+\-]\d*$/.test(str) ? str : str + 'Z'
  return parseISO(normalized)
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([])

  const load = () => notificationsApi.list().then(r => setNotifications(r.data))
  useEffect(() => { load() }, [])

  const markRead = async (id) => { await notificationsApi.markRead(id); load() }
  const markAll = async () => { await notificationsApi.markAllRead(); load() }

  const unread = notifications.filter(n => !n.is_read).length

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Notifications</h1>
            {unread > 0 && (
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                <span className="text-brand-600 dark:text-brand-400 font-medium">{unread}</span> unread
              </p>
            )}
          </div>
          {unread > 0 && (
            <button onClick={markAll} className="btn-secondary text-sm flex items-center gap-2">
              <CheckCheck size={15} /> Mark all read
            </button>
          )}
        </div>

        {notifications.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <Bell size={48} className="mx-auto mb-4 opacity-30" />
            <p className="font-medium">No notifications yet</p>
            <p className="text-sm mt-1">You're all caught up!</p>
          </div>
        ) : (
          <div className="space-y-2">
            {notifications.map(n => {
              const date = parseUTC(n.created_at)
              return (
                <div key={n.id} className={`card p-4 flex items-start gap-3 transition-all ${
                  !n.is_read ? 'border-brand-200 dark:border-brand-800 bg-brand-50/50 dark:bg-brand-900/10' : ''
                }`}>
                  <div className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${n.is_read ? 'bg-gray-200 dark:bg-gray-700' : 'bg-brand-500'}`} />
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium ${n.is_read ? 'text-gray-600 dark:text-gray-300' : 'text-gray-900 dark:text-white'}`}>{n.title}</p>
                    <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">{n.message}</p>
                    {/* Relative time shown; hover reveals full local datetime */}
                    <p
                      className="text-xs text-gray-400 mt-1.5 cursor-default"
                      title={format(date, 'PPpp')}
                    >
                      {formatDistanceToNow(date, { addSuffix: true })}
                    </p>
                  </div>
                  {!n.is_read && (
                    <button onClick={() => markRead(n.id)}
                      className="shrink-0 p-1.5 text-gray-400 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-900/30 rounded-lg transition-colors"
                      title="Mark as read">
                      <Check size={14} />
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
