'use client'
import { LeaderboardEntry } from '@/types'
import { formatSeconds } from '@/lib/utils'
import { Crown, Medal, Award, Star } from 'lucide-react'

interface LeaderboardTableProps {
  entries: LeaderboardEntry[]
  currentUserId: string
}

import RankBadge from './RankBadge'

const avatarColors = [
  'from-gold-500 to-gold-600', 'from-blue-500 to-blue-600',
  'from-purple-500 to-purple-600', 'from-emerald-500 to-emerald-600',
  'from-rose-500 to-rose-600', 'from-cyan-500 to-cyan-600',
]

export default function LeaderboardTable({ entries, currentUserId }: LeaderboardTableProps) {
  return (
    <div className="space-y-2">
      {entries.map((entry, idx) => {
        const isMe = entry.id === currentUserId
        const rankClass = entry.rank === 1 ? 'rank-1' : entry.rank === 2 ? 'rank-2' : entry.rank === 3 ? 'rank-3' : ''
        const colorIdx = idx % avatarColors.length

        return (
          <div
            key={entry.id}
            id={`leaderboard-row-${entry.rank}`}
            className={`
              flex items-center gap-4 px-5 py-4 rounded-2xl border border-white/5 transition-all duration-200
              ${rankClass || 'glass glass-hover'}
              ${isMe ? 'ring-1 ring-gold-500/40 ring-offset-0' : ''}
            `}
          >
            {/* Rank */}
            <div className="w-8 flex items-center justify-center flex-shrink-0">
              <RankBadge rank={entry.rank} />
            </div>

            {/* Avatar */}
            <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${avatarColors[colorIdx]} flex items-center justify-center flex-shrink-0 text-white font-bold text-sm shadow-lg`}>
              {entry.nickname.charAt(0).toUpperCase()}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className={`font-semibold text-sm truncate ${isMe ? 'text-gold-400' : 'text-white'}`}>
                  {entry.nickname}
                  {isMe && <span className="ml-1 text-xs text-gold-500/70">(you)</span>}
                </span>
              </div>
              <div className="text-xs text-slate-500 truncate">
                {entry.year} · {entry.major}
              </div>
            </div>

            {/* Sessions */}
            <div className="hidden sm:block text-center flex-shrink-0">
              <div className="text-xs text-slate-400 font-medium">{entry.session_count}</div>
              <div className="text-xs text-slate-600">sessions</div>
            </div>

            {/* Avg focus */}
            {Number(entry.avg_focus) > 0 && (
              <div className="hidden md:flex items-center gap-1 flex-shrink-0">
                <Star size={11} className="text-gold-400 fill-gold-400" />
                <span className="text-xs text-slate-400">{Number(entry.avg_focus).toFixed(1)}</span>
              </div>
            )}

            {/* Total time */}
            <div className="text-right flex-shrink-0">
              <div className={`font-bold text-sm ${entry.rank <= 3 ? 'text-gradient-gold' : 'text-slate-200'}`}>
                {formatSeconds(Number(entry.total_seconds))}
              </div>
              <div className="text-xs text-slate-600">
                {(Number(entry.total_seconds) / 3600).toFixed(1)}h
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
