import { Crown, Medal, Award } from 'lucide-react'

interface RankBadgeProps {
  rank: number
  className?: string
}

export default function RankBadge({ rank, className = '' }: RankBadgeProps) {
  if (rank === 1) {
    return (
      <div className={`relative flex items-center justify-center w-8 h-8 ${className}`}>
        <div className="absolute inset-0 bg-yellow-400/20 rounded-full blur-md animate-pulse"></div>
        <Crown size={22} className="text-yellow-400 fill-yellow-400/30 relative z-10 filter drop-shadow-md" />
      </div>
    )
  }
  if (rank === 2) {
    return (
      <div className={`relative flex items-center justify-center w-8 h-8 ${className}`}>
        <div className="absolute inset-0 bg-slate-300/10 rounded-full blur-sm"></div>
        <Medal size={20} className="text-slate-300 fill-slate-300/20 relative z-10" />
      </div>
    )
  }
  if (rank === 3) {
    return (
      <div className={`relative flex items-center justify-center w-8 h-8 ${className}`}>
        <div className="absolute inset-0 bg-amber-600/10 rounded-full blur-sm"></div>
        <Award size={20} className="text-amber-600 fill-amber-600/20 relative z-10" />
      </div>
    )
  }

  // Not top 3
  return (
    <div className={`flex items-center justify-center w-8 h-8 bg-white/5 rounded-full border border-white/10 ${className}`}>
      <span className="text-slate-400 text-xs font-mono font-medium">#{rank}</span>
    </div>
  )
}
