'use client'
export const dynamic = 'force-dynamic'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { StudySession } from '@/types'
import {
  getDailyStats, getWeeklyStats, getHeatmapData,
  calcProductivityScore, getTodaySeconds,
  getThisWeekSeconds, getThisMonthSeconds, formatSeconds
} from '@/lib/utils'
import StatCard from '@/components/analytics/StatCard'
import StudyBarChart from '@/components/analytics/StudyBarChart'
import WeeklyLineChart from '@/components/analytics/WeeklyLineChart'
import FocusHeatmap from '@/components/analytics/FocusHeatmap'
import { Clock, Zap, Calendar, TrendingUp, Target, Star } from 'lucide-react'

export default function AnalyticsPage() {
  const [sessions, setSessions] = useState<StudySession[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    const fetchSessions = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
      const { data } = await supabase
        .from('study_sessions')
        .select('*')
        .eq('user_id', user.id)
        .gte('started_at', thirtyDaysAgo.toISOString())
        .order('started_at', { ascending: false })
      setSessions(data || [])
      setLoading(false)
    }
    fetchSessions()
  }, [])

  const dailyStats = getDailyStats(sessions, 7)
  const weeklyStats = getWeeklyStats(sessions, 4)
  const { days, matrix } = getHeatmapData(sessions)
  const productivityScore = calcProductivityScore(sessions)
  const todaySeconds = getTodaySeconds(sessions)
  const weekSeconds = getThisWeekSeconds(sessions)
  const monthSeconds = getThisMonthSeconds(sessions)
  const avgFocus = sessions.filter(s => s.focus_rating).length
    ? sessions.filter(s => s.focus_rating).reduce((sum, s) => sum + (s.focus_rating || 0), 0) /
      sessions.filter(s => s.focus_rating).length
    : 0
  const totalSessions = sessions.length

  if (loading) {
    return (
      <div className="bg-animated min-h-screen p-6 lg:p-10">
        <div className="max-w-5xl mx-auto">
          <div className="h-8 w-48 bg-white/5 rounded-xl animate-pulse mb-8" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {[0,1,2,3].map(i => (
              <div key={i} className="h-28 bg-white/5 rounded-2xl animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-animated min-h-screen p-6 lg:p-10">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">Analytics</h1>
          <p className="text-slate-400 text-sm mt-0.5">Your study performance over time</p>
        </div>

        {/* Productivity Score */}
        <div className="glass-gold rounded-2xl p-6 mb-6 flex items-center justify-between">
          <div>
            <p className="text-slate-400 text-sm mb-1">Productivity Score</p>
            <div className="text-4xl font-bold text-gradient-gold">{productivityScore}</div>
            <p className="text-slate-500 text-xs mt-1">Based on hours × focus rating</p>
          </div>
          <div className="relative w-24 h-24">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
              <circle cx="18" cy="18" r="14" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="3"/>
              <circle
                cx="18" cy="18" r="14" fill="none"
                stroke="#E8A020" strokeWidth="3" strokeLinecap="round"
                strokeDasharray={`${(productivityScore / 100) * 87.96} 87.96`}
                style={{ filter: 'drop-shadow(0 0 4px rgba(232,160,32,0.5))' }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <Target size={20} className="text-gold-400" />
            </div>
          </div>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard label="Today" value={todaySeconds} icon={Clock} color="gold" />
          <StatCard label="This Week" value={weekSeconds} icon={Calendar} color="blue" />
          <StatCard label="This Month" value={monthSeconds} icon={TrendingUp} color="purple" />
          <div className="glass bg-gradient-to-br from-emerald-500/15 to-emerald-500/5 border border-emerald-500/20 rounded-2xl p-5">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-emerald-500/20 text-emerald-400 mb-3">
              <Star size={18} />
            </div>
            <div className="text-2xl font-bold text-emerald-300 mb-0.5">
              {avgFocus > 0 ? avgFocus.toFixed(1) : '—'}
            </div>
            <div className="text-slate-400 text-xs">Avg Focus Rating</div>
            <div className="text-slate-600 text-xs mt-1">{totalSessions} sessions</div>
          </div>
        </div>

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          <StudyBarChart data={dailyStats} />
          <WeeklyLineChart data={weeklyStats} />
        </div>

        {/* Heatmap */}
        <FocusHeatmap matrix={matrix} days={days} />

        {/* Recent Sessions */}
        {sessions.length > 0 && (
          <div className="glass rounded-2xl p-6 mt-6">
            <h3 className="text-sm font-semibold text-slate-300 mb-4">Recent Sessions</h3>
            <div className="space-y-3">
              {sessions.slice(0, 8).map(s => (
                <div key={s.id} className="flex items-center gap-4 py-2 border-b border-white/5 last:border-0">
                  <div className="w-2 h-2 rounded-full bg-gold-400 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-slate-200 font-medium">{s.subject}</div>
                    <div className="text-xs text-slate-500">
                      {new Date(s.started_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                  <div className="text-sm font-semibold text-gold-400">{formatSeconds(s.duration_seconds)}</div>
                  {s.focus_rating && (
                    <div className="flex">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <span key={i} className={`text-xs ${i < s.focus_rating! ? 'text-gold-400' : 'text-slate-700'}`}>★</span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {sessions.length === 0 && (
          <div className="text-center py-16 text-slate-500">
            <Zap size={40} className="mx-auto mb-4 opacity-30" />
            <p className="text-lg font-medium text-slate-400">No sessions yet</p>
            <p className="text-sm mt-1">Start the timer to record your first study session!</p>
          </div>
        )}
      </div>
    </div>
  )
}
