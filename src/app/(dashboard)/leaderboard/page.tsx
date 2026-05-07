'use client'
export const dynamic = 'force-dynamic'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { LeaderboardEntry } from '@/types'
import LeaderboardTable from '@/components/leaderboard/LeaderboardTable'
import { Trophy, RefreshCw, Users, Loader2 } from 'lucide-react'
import { formatSeconds } from '@/lib/utils'

type Period = 'weekly' | 'monthly'

export default function LeaderboardPage() {
  const [period, setPeriod] = useState<Period>('weekly')
  const [entries, setEntries] = useState<LeaderboardEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [currentUserId, setCurrentUserId] = useState('')
  const [myRank, setMyRank] = useState<LeaderboardEntry | null>(null)
  const [lastUpdated, setLastUpdated] = useState(new Date())
  const supabase = createClient()

  const fetchLeaderboard = async (p: Period) => {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (user) setCurrentUserId(user.id)

    const view = p === 'weekly' ? 'leaderboard_weekly' : 'leaderboard_monthly'
    const { data } = await supabase.from(view).select('*').limit(50)

    if (data) {
      setEntries(data)
      if (user) {
        const mine = data.find(e => e.id === user.id) || null
        setMyRank(mine)
      }
    }
    setLastUpdated(new Date())
    setLoading(false)
  }

  useEffect(() => {
    fetchLeaderboard(period)
    // Real-time subscription
    const channel = supabase
      .channel('leaderboard-realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'study_sessions' },
        () => fetchLeaderboard(period))
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [period])

  return (
    <div className="bg-animated min-h-screen p-6 lg:p-10">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <Trophy size={22} className="text-gold-400" />
              Leaderboard
            </h1>
            <p className="text-slate-400 text-sm mt-0.5">
              SJSU Spartans ranked by study time
            </p>
          </div>
          <button
            id="refresh-leaderboard-btn"
            onClick={() => fetchLeaderboard(period)}
            className="w-9 h-9 glass rounded-xl flex items-center justify-center text-slate-400 hover:text-white transition-colors"
            title="Refresh"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>

        {/* My rank snapshot */}
        {myRank && (
          <div className="glass-gold rounded-2xl p-5 mb-6 flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-gradient-gold flex items-center justify-center text-white font-bold text-sm">
              {myRank.nickname.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1">
              <div className="text-sm font-semibold text-white">Your Ranking</div>
              <div className="text-xs text-slate-400">{myRank.major} · {myRank.year}</div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-gradient-gold">#{myRank.rank}</div>
              <div className="text-xs text-slate-400">{formatSeconds(Number(myRank.total_seconds))}</div>
            </div>
          </div>
        )}

        {/* Period toggle */}
        <div className="flex glass p-1.5 rounded-2xl mb-6 gap-2">
          {(['weekly', 'monthly'] as Period[]).map(p => (
            <button
              key={p}
              id={`period-${p}`}
              onClick={() => setPeriod(p)}
              className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                period === p
                  ? 'bg-gradient-gold text-navy-900 shadow-gold-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {p === 'weekly' ? '📅 This Week' : '📆 This Month'}
            </button>
          ))}
        </div>

        {/* Participants count */}
        <div className="flex items-center gap-2 text-xs text-slate-500 mb-4">
          <Users size={12} />
          <span>{entries.length} Spartans competing</span>
          <span className="ml-auto">Updated {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </div>

        {/* Table */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 size={28} className="text-gold-400 animate-spin" />
          </div>
        ) : entries.length > 0 ? (
          <LeaderboardTable entries={entries} currentUserId={currentUserId} />
        ) : (
          <div className="text-center py-20 text-slate-500">
            <Trophy size={40} className="mx-auto mb-4 opacity-20" />
            <p className="text-slate-400">No study sessions this {period === 'weekly' ? 'week' : 'month'} yet.</p>
            <p className="text-sm mt-1">Be the first to claim the top spot!</p>
          </div>
        )}
      </div>
    </div>
  )
}
