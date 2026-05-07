'use client'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { DailyStats } from '@/types'

interface StudyBarChartProps {
  data: DailyStats[]
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const hours = (payload[0].value / 3600).toFixed(1)
    return (
      <div className="glass rounded-xl px-4 py-3 shadow-glass text-sm">
        <p className="text-slate-300 font-medium mb-1">{label}</p>
        <p className="text-gold-400 font-bold">{hours}h studied</p>
        {payload[0].payload.session_count > 0 && (
          <p className="text-slate-500 text-xs mt-0.5">
            {payload[0].payload.session_count} session{payload[0].payload.session_count > 1 ? 's' : ''}
          </p>
        )}
      </div>
    )
  }
  return null
}

export default function StudyBarChart({ data }: StudyBarChartProps) {
  const today = new Date().toLocaleDateString('en-US', { weekday: 'short' })
  return (
    <div className="glass rounded-2xl p-6">
      <h3 className="text-sm font-semibold text-slate-300 mb-1">Daily Study Hours</h3>
      <p className="text-xs text-slate-500 mb-5">Last 7 days</p>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={data} barCategoryGap="30%">
          <XAxis
            dataKey="date"
            tick={{ fill: '#64748b', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tickFormatter={v => `${(v / 3600).toFixed(0)}h`}
            tick={{ fill: '#64748b', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={30}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
          <Bar dataKey="total_seconds" radius={[6, 6, 0, 0]}>
            {data.map((entry, i) => (
              <Cell
                key={i}
                fill={entry.date === today ? '#E8A020' : 'rgba(232,160,32,0.35)'}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
