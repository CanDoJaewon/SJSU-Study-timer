'use client'
import { formatSeconds } from '@/lib/utils'
import { LucideIcon } from 'lucide-react'

interface StatCardProps {
  label: string
  value: number
  icon: LucideIcon
  color: 'gold' | 'blue' | 'purple' | 'emerald'
  subtitle?: string
}

const COLOR_MAP = {
  gold: {
    bg: 'from-gold-500/15 to-gold-500/5',
    border: 'border-gold-500/20',
    icon: 'text-gold-400 bg-gold-500/20',
    value: 'text-gradient-gold',
  },
  blue: {
    bg: 'from-blue-500/15 to-blue-500/5',
    border: 'border-blue-500/20',
    icon: 'text-blue-400 bg-blue-500/20',
    value: 'text-blue-300',
  },
  purple: {
    bg: 'from-purple-500/15 to-purple-500/5',
    border: 'border-purple-500/20',
    icon: 'text-purple-400 bg-purple-500/20',
    value: 'text-purple-300',
  },
  emerald: {
    bg: 'from-emerald-500/15 to-emerald-500/5',
    border: 'border-emerald-500/20',
    icon: 'text-emerald-400 bg-emerald-500/20',
    value: 'text-emerald-300',
  },
}

export default function StatCard({ label, value, icon: Icon, color, subtitle }: StatCardProps) {
  const c = COLOR_MAP[color]
  return (
    <div className={`glass bg-gradient-to-br ${c.bg} border ${c.border} rounded-2xl p-5`}>
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c.icon}`}>
          <Icon size={18} />
        </div>
      </div>
      <div className={`text-2xl font-bold mb-0.5 ${c.value}`}>
        {formatSeconds(value)}
      </div>
      <div className="text-slate-400 text-xs">{label}</div>
      {subtitle && <div className="text-slate-600 text-xs mt-1">{subtitle}</div>}
    </div>
  )
}
