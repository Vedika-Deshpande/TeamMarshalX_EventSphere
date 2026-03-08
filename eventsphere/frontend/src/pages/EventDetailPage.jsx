import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Navbar from '../components/shared/Navbar'
import { useAuth } from '../context/AuthContext'
import { eventsApi, registrationsApi, teamsApi, announcementsApi, checkinsApi } from '../api'
import { Calendar, MapPin, Users, Megaphone, Trash2, Download, QrCode, Tag, Clock, CheckCircle2 } from 'lucide-react'
import { format, parseISO } from 'date-fns'

function parseUTC(str) {
  if (!str) return new Date()
  const normalized = /[Z+\-]\d*$/.test(str) ? str : str + 'Z'
  return parseISO(normalized)
}

function QRModal({ token, onClose }) {
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(token)}`
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 px-4">
      <div className="card p-8 w-full max-w-sm text-center">
        <h3 className="font-bold text-gray-900 dark:text-white text-lg mb-2">Your Check-in QR Code</h3>
        <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">Show this to the event organizer at check-in</p>
        <div className="bg-white p-4 rounded-2xl inline-block mb-6 shadow-inner">
          <img src={qrUrl} alt="QR Code" className="w-52 h-52" />
        </div>
        <p className="text-xs text-gray-400 font-mono break-all mb-4">{token}</p>
        <button onClick={onClose} className="btn-secondary w-full">Close</button>
      </div>
    </div>
  )
}

export default function EventDetailPage({ adminMode = false }) {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [event, setEvent] = useState(null)
  const [registered, setRegistered] = useState(false)
  const [onWaitlist, setOnWaitlist] = useState(false)
  const [registrations, setRegistrations] = useState([])
  const [checkinIds, setCheckinIds] = useState(new Set())
  const [announcements, setAnnouncements] = useState([])
  const [teams, setTeams] = useState([])
  const [teamForm, setTeamForm] = useState({ name: '' })
  const [joinCode, setJoinCode] = useState('')
  const [annForm, setAnnForm] = useState({ title: '', message: '' })
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState({ text: '', type: 'info' })
  const [qrToken, setQrToken] = useState(null)
  const [showQR, setShowQR] = useState(false)
  const [qrVerifyCode, setQrVerifyCode] = useState('')

  const isAdmin = user?.role === 'admin'

  const showMsg = (text, type = 'success') => {
    setMsg({ text, type })
    setTimeout(() => setMsg({ text: '', type: 'info' }), 4000)
  }

  useEffect(() => {
    eventsApi.get(id).then(r => setEvent(r.data))
    announcementsApi.eventAnnouncements(id).then(r => setAnnouncements(r.data))
    if (isAdmin) {
      registrationsApi.eventRegistrations(id).then(r => setRegistrations(r.data)).catch(() => {})
      checkinsApi.eventCheckins(id).then(r => setCheckinIds(new Set(r.data.map(c => c.user_id)))).catch(() => {})
    } else {
      registrationsApi.myRegistrations().then(r => {
        setRegistered(r.data.some(reg => reg.event_id === parseInt(id)))
      })
      registrationsApi.myWaitlist().then(r => {
        setOnWaitlist(r.data.some(w => w.event_id === parseInt(id)))
      }).catch(() => {})
      checkinsApi.myCheckin(id).then(r => { if (r.data?.qr_token) setQrToken(r.data.qr_token) }).catch(() => {})
    }
    teamsApi.eventTeams(id).then(r => setTeams(r.data)).catch(() => {})
  }, [id])

  const handleRegister = async () => {
    setLoading(true)
    try {
      await registrationsApi.register({ event_id: parseInt(id) })
      setRegistered(true)
      showMsg('Successfully registered!')
      eventsApi.get(id).then(r => setEvent(r.data))
    } catch (e) { showMsg(e.response?.data?.detail || 'Failed to register', 'error') }
    finally { setLoading(false) }
  }

  const handleUnregister = async () => {
    setLoading(true)
    try {
      await registrationsApi.unregister(parseInt(id))
      setRegistered(false)
      showMsg('Unregistered successfully')
      eventsApi.get(id).then(r => setEvent(r.data))
    } catch (e) { showMsg(e.response?.data?.detail || 'Failed', 'error') }
    finally { setLoading(false) }
  }

  const handleJoinWaitlist = async () => {
    setLoading(true)
    try {
      await registrationsApi.joinWaitlist({ event_id: parseInt(id) })
      setOnWaitlist(true)
      showMsg("You're on the waitlist! We'll notify you if a spot opens.")
      eventsApi.get(id).then(r => setEvent(r.data))
    } catch (e) { showMsg(e.response?.data?.detail || 'Failed', 'error') }
    finally { setLoading(false) }
  }

  const handleLeaveWaitlist = async () => {
    setLoading(true)
    try {
      await registrationsApi.leaveWaitlist(parseInt(id))
      setOnWaitlist(false)
      showMsg('Removed from waitlist')
      eventsApi.get(id).then(r => setEvent(r.data))
    } catch (e) { showMsg(e.response?.data?.detail || 'Failed', 'error') }
    finally { setLoading(false) }
  }

  const handleGetQR = async () => {
    try {
      const res = await checkinsApi.generateQR(parseInt(id))
      setQrToken(res.data.qr_token)
      setShowQR(true)
    } catch (e) { showMsg(e.response?.data?.detail || 'Failed to generate QR', 'error') }
  }

  const handleCreateTeam = async (e) => {
    e.preventDefault()
    try {
      await teamsApi.create({ name: teamForm.name, event_id: parseInt(id) })
      setTeamForm({ name: '' })
      teamsApi.eventTeams(id).then(r => setTeams(r.data))
      showMsg('Team created!')
    } catch (err) { showMsg(err.response?.data?.detail || 'Error', 'error') }
  }

  const handleJoinTeam = async (e) => {
    e.preventDefault()
    try {
      await teamsApi.join({ join_code: joinCode })
      setJoinCode('')
      teamsApi.eventTeams(id).then(r => setTeams(r.data))
      showMsg('Joined team!')
    } catch (err) { showMsg(err.response?.data?.detail || 'Invalid code', 'error') }
  }

  const handleAnnouncement = async (e) => {
    e.preventDefault()
    try {
      await announcementsApi.create({ event_id: parseInt(id), ...annForm })
      setAnnForm({ title: '', message: '' })
      announcementsApi.eventAnnouncements(id).then(r => setAnnouncements(r.data))
      showMsg('Announcement sent!')
    } catch (err) { showMsg(err.response?.data?.detail || 'Error', 'error') }
  }

  const handleCheckin = async (userId) => {
    try {
      await checkinsApi.checkin({ user_id: userId, event_id: parseInt(id) })
      setCheckinIds(prev => new Set([...prev, userId]))
      showMsg('Checked in!')
    } catch (err) { showMsg(err.response?.data?.detail || 'Already checked in', 'error') }
  }

  const handleQRVerify = async (e) => {
    e.preventDefault()
    try {
      const res = await checkinsApi.verifyQR({ qr_token: qrVerifyCode })
      setCheckinIds(prev => new Set([...prev, res.data.user_id]))
      setQrVerifyCode('')
      showMsg('QR check-in successful!')
    } catch (err) { showMsg(err.response?.data?.detail || 'Invalid QR', 'error') }
  }

  const handleExport = async () => {
    try {
      const res = await registrationsApi.exportCSV(parseInt(id))
      const url = URL.createObjectURL(new Blob([res.data]))
      const a = document.createElement('a')
      a.href = url
      a.download = `${event.title.replace(/\s+/g, '_')}_participants.csv`
      a.click()
    } catch { showMsg('Export failed', 'error') }
  }

  const handleDeleteEvent = async () => {
    if (!confirm('Delete this event?')) return
    await eventsApi.delete(id)
    navigate('/admin/events')
  }

  const isFull = event && event.registration_count >= event.capacity

  if (!event) return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    </div>
  )

  const statusConfig = {
    upcoming: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
    ongoing: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
    completed: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
    cancelled: 'bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400',
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      {showQR && qrToken && <QRModal token={qrToken} onClose={() => setShowQR(false)} />}

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="card overflow-hidden mb-6">
          {event.cover_image_url && (
            <div className="h-48 overflow-hidden">
              <img src={event.cover_image_url} alt={event.title} className="w-full h-full object-cover" />
            </div>
          )}
          {!event.cover_image_url && <div className="h-2 bg-gradient-to-r from-brand-500 to-brand-700" />}

          <div className="p-6">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  {event.category && (
                    <span className="text-xs px-2.5 py-1 rounded-full bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-300 font-medium flex items-center gap-1">
                      <Tag size={11} />{event.category}
                    </span>
                  )}
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize ${statusConfig[event.status]}`}>
                    {event.status}
                  </span>
                </div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{event.title}</h1>
                {event.description && <p className="text-gray-500 dark:text-gray-400 mt-2 leading-relaxed">{event.description}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm text-gray-600 dark:text-gray-400 mb-5">
              <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800 rounded-xl p-3">
                <Calendar size={15} className="text-brand-500 shrink-0" />
                <span>{format(parseUTC(event.start_date), 'MMM d')} — {format(parseUTC(event.end_date), 'MMM d, yyyy')}</span>
              </div>
              {event.venue && (
                <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800 rounded-xl p-3">
                  <MapPin size={15} className="text-brand-500 shrink-0" />{event.venue}
                </div>
              )}
              <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800 rounded-xl p-3">
                <Users size={15} className="text-brand-500 shrink-0" />
                {event.registration_count} / {event.capacity}
                {event.enable_waitlist && event.waitlist_count > 0 && (
                  <span className="text-violet-600 dark:text-violet-400 text-xs ml-1">+{event.waitlist_count} waiting</span>
                )}
              </div>
            </div>

            {/* Capacity bar */}
            <div className="mb-5">
              <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2">
                <div className={`h-2 rounded-full transition-all ${isFull ? 'bg-red-500' : event.registration_count / event.capacity > 0.75 ? 'bg-amber-500' : 'bg-brand-500'}`}
                  style={{ width: `${Math.min(100, Math.round((event.registration_count / event.capacity) * 100))}%` }} />
              </div>
            </div>

            {/* Message */}
            {msg.text && (
              <div className={`mb-4 px-4 py-3 rounded-xl text-sm font-medium ${
                msg.type === 'error' ? 'bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400' :
                'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
              }`}>{msg.text}</div>
            )}

            {/* Participant Actions */}
            {!isAdmin && (
              <div className="flex flex-wrap gap-3">
                {registered ? (
                  <>
                    <button onClick={handleUnregister} disabled={loading}
                      className="btn-secondary text-sm border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30">
                      Unregister
                    </button>
                    <button onClick={qrToken ? () => setShowQR(true) : handleGetQR}
                      className="btn-primary text-sm flex items-center gap-2">
                      <QrCode size={15} /> {qrToken ? 'Show QR Code' : 'Get QR Code'}
                    </button>
                  </>
                ) : isFull && event.enable_waitlist ? (
                  onWaitlist ? (
                    <button onClick={handleLeaveWaitlist} disabled={loading}
                      className="btn-secondary text-sm flex items-center gap-2 text-violet-600 border-violet-200">
                      <Clock size={15} /> Leave Waitlist
                    </button>
                  ) : (
                    <button onClick={handleJoinWaitlist} disabled={loading}
                      className="btn-primary text-sm flex items-center gap-2 bg-violet-600 hover:bg-violet-700">
                      <Clock size={15} /> Join Waitlist
                    </button>
                  )
                ) : (
                  <button onClick={handleRegister} disabled={loading || isFull}
                    className="btn-primary text-sm">
                    {isFull ? 'Event Full' : 'Register Now'}
                  </button>
                )}
              </div>
            )}

            {/* Admin Actions */}
            {isAdmin && (
              <div className="flex flex-wrap gap-2">
                <button onClick={handleExport} className="btn-secondary text-sm flex items-center gap-2">
                  <Download size={14} /> Export CSV
                </button>
                <button onClick={handleDeleteEvent}
                  className="text-sm flex items-center gap-1.5 px-4 py-2.5 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-xl transition-colors">
                  <Trash2 size={14} /> Delete Event
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Teams */}
          {event.allow_teams && (
            <div className="card p-6">
              <h2 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Users size={16} className="text-brand-500" /> Teams
              </h2>
              {!isAdmin && registered && (
                <div className="mb-4 space-y-2">
                  <form onSubmit={handleCreateTeam} className="flex gap-2">
                    <input value={teamForm.name} onChange={e => setTeamForm({ name: e.target.value })} placeholder="Team name"
                      className="input" required />
                    <button type="submit" className="btn-primary text-sm px-4 shrink-0">Create</button>
                  </form>
                  <form onSubmit={handleJoinTeam} className="flex gap-2">
                    <input value={joinCode} onChange={e => setJoinCode(e.target.value)} placeholder="Join code"
                      className="input" required />
                    <button type="submit" className="btn-secondary text-sm px-4 shrink-0">Join</button>
                  </form>
                </div>
              )}
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {teams.map(team => {
                  const isMember = team.members?.some(m => m.user_id === user?.id)
                  const showCode = isMember && team.join_code !== '••••••'
                  return (
                  <div key={team.id} className="p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                    <div className="flex justify-between items-center">
                      <span className="font-medium text-sm text-gray-900 dark:text-gray-100">{team.name}</span>
                      {showCode
                        ? <span className="text-xs text-gray-500 font-mono bg-gray-200 dark:bg-gray-700 px-2 py-0.5 rounded-lg">{team.join_code}</span>
                        : <span className="text-xs text-gray-400 font-mono bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded-lg" title="Only members can see this">••••••</span>
                      }
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{team.members?.length ?? 0} members</p>
                  </div>
                  )
                })}
                {teams.length === 0 && <p className="text-center text-gray-400 text-sm py-4">No teams yet</p>}
              </div>
            </div>
          )}

          {/* Announcements */}
          <div className="card p-6">
            <h2 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Megaphone size={16} className="text-amber-500" /> Announcements
            </h2>
            {isAdmin && (
              <form onSubmit={handleAnnouncement} className="mb-4 space-y-2">
                <input value={annForm.title} onChange={e => setAnnForm({ ...annForm, title: e.target.value })} placeholder="Title"
                  className="input" required />
                <textarea value={annForm.message} onChange={e => setAnnForm({ ...annForm, message: e.target.value })} placeholder="Message"
                  rows={2} className="input resize-none" required />
                <button type="submit" className="btn-primary text-sm w-full">Send Announcement</button>
              </form>
            )}
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {announcements.map(ann => (
                <div key={ann.id} className="p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-900 rounded-xl">
                  <p className="font-medium text-sm text-gray-900 dark:text-gray-100">{ann.title}</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">{ann.message}</p>
                  <p className="text-xs text-gray-400 mt-1">{format(parseUTC(ann.created_at), 'MMM d, h:mm a')}</p>
                </div>
              ))}
              {announcements.length === 0 && <p className="text-center text-gray-400 text-sm py-4">No announcements</p>}
            </div>
          </div>

          {/* Admin: QR Verify + Participant list */}
          {isAdmin && (
            <div className="card p-6 lg:col-span-2">
              <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
                <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  Participants & Check-in ({registrations.length})
                </h2>
                <form onSubmit={handleQRVerify} className="flex gap-2">
                  <input value={qrVerifyCode} onChange={e => setQrVerifyCode(e.target.value)} placeholder="Paste QR token to verify"
                    className="input text-xs py-2" required />
                  <button type="submit" className="btn-primary text-xs px-3 py-2 flex items-center gap-1 shrink-0">
                    <QrCode size={13} /> Verify QR
                  </button>
                </form>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b border-gray-100 dark:border-gray-800">
                    <tr>
                      <th className="pb-3 text-left text-gray-500 dark:text-gray-400 font-medium">Name</th>
                      <th className="pb-3 text-left text-gray-500 dark:text-gray-400 font-medium hidden sm:table-cell">Email</th>
                      <th className="pb-3 text-left text-gray-500 dark:text-gray-400 font-medium hidden md:table-cell">Registered</th>
                      <th className="pb-3 text-left text-gray-500 dark:text-gray-400 font-medium">Status</th>
                      <th className="pb-3 text-left text-gray-500 dark:text-gray-400 font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                    {registrations.map(reg => {
                      const isCheckedIn = checkinIds.has(reg.user_id)
                      return (
                        <tr key={reg.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                          <td className="py-3 font-medium text-gray-900 dark:text-gray-100">{reg.user?.name || '—'}</td>
                          <td className="py-3 text-gray-500 dark:text-gray-400 hidden sm:table-cell">{reg.user?.email || '—'}</td>
                          <td className="py-3 text-gray-500 dark:text-gray-400 hidden md:table-cell">{format(parseUTC(reg.registered_at), 'MMM d')}</td>
                          <td className="py-3">
                            {isCheckedIn ? (
                              <span className="flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                                <CheckCircle2 size={13} /> Checked in
                              </span>
                            ) : (
                              <span className="text-xs text-gray-400">Pending</span>
                            )}
                          </td>
                          <td className="py-3">
                            {!isCheckedIn && (
                              <button onClick={() => handleCheckin(reg.user_id)}
                                className="text-xs px-2.5 py-1.5 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-200 dark:hover:bg-emerald-900/60 rounded-lg transition-colors">
                                Check In
                              </button>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
                {registrations.length === 0 && <p className="text-center text-gray-400 py-6">No registrations yet</p>}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
