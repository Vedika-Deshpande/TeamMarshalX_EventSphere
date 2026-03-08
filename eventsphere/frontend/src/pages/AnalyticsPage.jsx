import { useEffect, useState } from 'react'
import Navbar from '../components/shared/Navbar'
import { adminApi, registrationsApi } from '../api'
import { BarChart2, Download, TrendingUp, Users, CheckSquare, Clock } from 'lucide-react'

function ProgressBar({ value, max, color = 'bg-brand-500' }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 bg-gray-100 dark:bg-gray-800 rounded-full h-2">
        <div className={`h-2 rounded-full transition-all ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs text-gray-500 dark:text-gray-400 w-8 text-right">{pct}%</span>
    </div>
  )
}

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    adminApi.analytics().then(r => { setAnalytics(r.data); setLoading(false) })
  }, [])

  const handleExport = async (eventId, title) => {
    try {
      const res = await registrationsApi.exportCSV(eventId)
      const url = URL.createObjectURL(new Blob([res.data]))
      const a = document.createElement('a')
      a.href = url
      a.download = `${title.replace(/\s+/g, '_')}_participants.csv`
      a.click()
      URL.revokeObjectURL(url)
    } catch (e) { alert('Export failed') }
  }

  const totals = analytics.reduce((acc, e) => ({
    registrations: acc.registrations + e.registrations,
    checkins: acc.checkins + e.checkins,
    capacity: acc.capacity + e.capacity,
    waitlist: acc.waitlist + e.waitlist,
  }), { registrations: 0, checkins: 0, capacity: 0, waitlist: 0 })

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <BarChart2 size={24} className="text-brand-600" /> Analytics
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Event performance overview</p>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Registrations', value: totals.registrations, icon: Users, color: 'text-brand-600 bg-brand-50 dark:bg-brand-900/30' },
            { label: 'Total Check-ins', value: totals.checkins, icon: CheckSquare, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30' },
            { label: 'Total Capacity', value: totals.capacity, icon: TrendingUp, color: 'text-amber-600 bg-amber-50 dark:bg-amber-900/30' },
            { label: 'On Waitlists', value: totals.waitlist, icon: Clock, color: 'text-violet-600 bg-violet-50 dark:bg-violet-900/30' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="card p-5 flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
                <Icon size={18} />
              </div>
              <div>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{value}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Events table */}
        <div className="card overflow-hidden">
          <div className="p-5 border-b border-gray-100 dark:border-gray-800">
            <h2 className="font-semibold text-gray-900 dark:text-white">Per-Event Breakdown</h2>
          </div>
          {loading ? (
            <p className="text-center py-12 text-gray-400">Loading analytics…</p>
          ) : analytics.length === 0 ? (
            <p className="text-center py-12 text-gray-400">No events yet</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                  <tr>
                    <th className="text-left px-6 py-3 text-gray-500 dark:text-gray-400 font-medium">Event</th>
                    <th className="text-left px-6 py-3 text-gray-500 dark:text-gray-400 font-medium hidden sm:table-cell">Fill Rate</th>
                    <th className="text-left px-6 py-3 text-gray-500 dark:text-gray-400 font-medium hidden md:table-cell">Check-in Rate</th>
                    <th className="text-left px-6 py-3 text-gray-500 dark:text-gray-400 font-medium hidden lg:table-cell">Waitlist</th>
                    <th className="text-right px-6 py-3 text-gray-500 dark:text-gray-400 font-medium">Export</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                  {analytics.map(e => (
                    <tr key={e.event_id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                      <td className="px-6 py-4">
                        <p className="font-medium text-gray-900 dark:text-gray-100">{e.event_title}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{e.registrations} / {e.capacity} registered</p>
                      </td>
                      <td className="px-6 py-4 hidden sm:table-cell w-40">
                        <ProgressBar value={e.registrations} max={e.capacity}
                          color={e.fill_rate >= 100 ? 'bg-red-500' : e.fill_rate > 75 ? 'bg-amber-500' : 'bg-brand-500'} />
                      </td>
                      <td className="px-6 py-4 hidden md:table-cell w-40">
                        <ProgressBar value={e.checkins} max={e.registrations} color="bg-emerald-500" />
                      </td>
                      <td className="px-6 py-4 hidden lg:table-cell">
                        <span className="text-gray-600 dark:text-gray-400">{e.waitlist}</span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleExport(e.event_id, e.event_title)}
                          className="flex items-center gap-1.5 text-xs text-brand-600 hover:text-brand-700 font-medium ml-auto px-2.5 py-1.5 rounded-lg hover:bg-brand-50 dark:hover:bg-brand-900/30 transition-colors"
                        >
                          <Download size={13} /> CSV
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
