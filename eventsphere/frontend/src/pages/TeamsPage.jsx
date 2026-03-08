import { useEffect, useState } from 'react'
import Navbar from '../components/shared/Navbar'
import { teamsApi } from '../api'
import { Users, Copy, Check, Crown, Lock } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function TeamsPage() {
  const [teams, setTeams] = useState([])
  const [copied, setCopied] = useState(null)
  const { user } = useAuth()

  useEffect(() => { teamsApi.myTeams().then(r => setTeams(r.data)) }, [])

  const copyCode = (code) => {
    navigator.clipboard.writeText(code)
    setCopied(code)
    setTimeout(() => setCopied(null), 2000)
  }

  // Show join code only if the current user is a member and code isn't masked
  const canSeeCode = (team) => {
    const isMember = team.members?.some(m => m.user_id === user?.id)
    return isMember && team.join_code !== '••••••'
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Teams</h1>
          <span className="text-sm text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-full">{teams.length} teams</span>
        </div>

        {teams.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <Users size={48} className="mx-auto mb-4 opacity-30" />
            <p className="font-medium text-lg">No teams yet</p>
            <p className="text-sm mt-1">Register for an event and create or join a team there.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {teams.map(team => (
              <div key={team.id} className="card p-5 hover:shadow-md transition-all">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-brand-100 dark:bg-brand-900/40 rounded-xl flex items-center justify-center text-brand-600 dark:text-brand-300 font-bold">
                      {team.name[0]?.toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">{team.name}</h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Event #{team.event_id}</p>
                    </div>
                  </div>

                  {canSeeCode(team) ? (
                    <button onClick={() => copyCode(team.join_code)}
                      className={`flex items-center gap-1.5 text-xs font-mono px-2.5 py-1.5 rounded-lg border transition-all ${
                        copied === team.join_code
                          ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 border-emerald-200 dark:border-emerald-800'
                          : 'bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700 hover:border-brand-300'
                      }`}>
                      {copied === team.join_code ? <Check size={12} /> : <Copy size={12} />}
                      {team.join_code}
                    </button>
                  ) : (
                    <span
                      className="flex items-center gap-1.5 text-xs font-mono px-2.5 py-1.5 rounded-lg border bg-gray-50 dark:bg-gray-800 text-gray-400 dark:text-gray-600 border-gray-200 dark:border-gray-700 cursor-not-allowed"
                      title="Only team members can see the join code">
                      <Lock size={12} /> ••••••
                    </span>
                  )}
                </div>

                <div>
                  <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
                    Members ({team.members?.length ?? 0})
                  </p>
                  <div className="space-y-1.5">
                    {team.members?.map(m => (
                      <div key={m.id} className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                        <div className="w-7 h-7 rounded-lg bg-brand-100 dark:bg-brand-900/40 text-brand-600 dark:text-brand-300 flex items-center justify-center text-xs font-bold">
                          {m.user?.name?.[0]?.toUpperCase() || '?'}
                        </div>
                        <span className="text-sm text-gray-700 dark:text-gray-300">{m.user?.name || `User #${m.user_id}`}</span>
                        {m.user_id === team.owner_id && (
                          <span className="ml-auto flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400 font-medium">
                            <Crown size={11} /> Owner
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
