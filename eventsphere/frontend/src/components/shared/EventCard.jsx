import { Link } from 'react-router-dom'
import { Calendar, MapPin, Users, Tag } from 'lucide-react'
import { format } from 'date-fns'

const statusConfig = {
  upcoming: { color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300', dot: 'bg-blue-500' },
  ongoing: { color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300', dot: 'bg-emerald-500' },
  completed: { color: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400', dot: 'bg-gray-400' },
  cancelled: { color: 'bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400', dot: 'bg-red-500' },
}

const categoryColors = {
  'Technology': 'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300',
  'Business': 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  'Arts': 'bg-pink-100 text-pink-700 dark:bg-pink-900/40 dark:text-pink-300',
  'Sports': 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300',
  'Education': 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  'Other': 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
}

export default function EventCard({ event, linkPrefix = '/events', actions }) {
  const cfg = statusConfig[event.status] || statusConfig.upcoming
  const fillPct = event.capacity > 0 ? Math.min(100, Math.round((event.registration_count / event.capacity) * 100)) : 0
  const catColor = categoryColors[event.category] || categoryColors['Other']

  return (
    <div className="card hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col group">
      {/* Cover image or gradient header */}
      {event.cover_image_url ? (
        <div className="h-36 overflow-hidden">
          <img src={event.cover_image_url} alt={event.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        </div>
      ) : (
        <div className="h-2 bg-gradient-to-r from-brand-500 to-brand-700" />
      )}

      <div className="p-5 flex flex-col gap-3 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-base leading-tight line-clamp-2">{event.title}</h3>
          <span className={`shrink-0 text-xs px-2.5 py-1 rounded-full font-medium capitalize flex items-center gap-1 ${cfg.color}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
            {event.status}
          </span>
        </div>

        {event.category && (
          <span className={`self-start text-xs px-2 py-0.5 rounded-md font-medium flex items-center gap-1 ${catColor}`}>
            <Tag size={10} />{event.category}
          </span>
        )}

        {event.description && (
          <p className="text-gray-500 dark:text-gray-400 text-sm line-clamp-2">{event.description}</p>
        )}

        <div className="space-y-1.5 text-sm text-gray-600 dark:text-gray-400">
          <div className="flex items-center gap-2">
            <Calendar size={13} className="text-brand-500 shrink-0" />
            <span>{format(new Date(event.start_date), 'MMM d')} — {format(new Date(event.end_date), 'MMM d, yyyy')}</span>
          </div>
          {event.venue && (
            <div className="flex items-center gap-2">
              <MapPin size={13} className="text-brand-500 shrink-0" />
              <span className="truncate">{event.venue}</span>
            </div>
          )}
          <div className="flex items-center gap-2">
            <Users size={13} className="text-brand-500 shrink-0" />
            <span>{event.registration_count ?? 0} / {event.capacity}</span>
          </div>
        </div>

        {/* Capacity bar */}
        <div className="space-y-1">
          <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-1.5">
            <div
              className={`h-1.5 rounded-full transition-all ${fillPct >= 100 ? 'bg-red-500' : fillPct > 75 ? 'bg-amber-500' : 'bg-brand-500'}`}
              style={{ width: `${fillPct}%` }}
            />
          </div>
          <p className="text-xs text-gray-400">{fillPct}% full{event.enable_waitlist && event.registration_count >= event.capacity ? ' · Waitlist open' : ''}</p>
        </div>

        <div className="flex items-center gap-2 mt-auto pt-1">
          <Link to={`${linkPrefix}/${event.id}`}
            className="flex-1 text-center btn-primary text-sm py-2">
            View Details
          </Link>
          {actions}
        </div>
      </div>
    </div>
  )
}
