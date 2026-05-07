'use client'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts'
import { WeeklyStats } from '@/types'

interface WeeklyLineChartProps {
  data: WeeklyStats[]
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const hours = (payload[0].value / 3600).toFixed(1)
    return (
      <div className="glass rounded-xl px-4 py-3 shadow-glass text-sm">
        <p className="text-slate-300 font-medium mb-1">Week of {label}</p>
        <p className="text-blue-300 font-bold">{hours}h total</p>
      </div>
    )
  }
  return null
}

export default function WeeklyLineChart({ data }: WeeklyLineChartProps) {
  return (
    <div className="glass rounded-2xl p-6">
      <h3 className="text-sm font-semibold text-slate-300 mb-1">Weekly Trend</h3>
      <p className="text-xs text-slate-500 mb-5">Last 4 weeks</p>
      <ResponsiveContainer width="100%" height={180}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="blueGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="week_start"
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
          <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(255,255,255,0.05)', strokeWidth: 2 }} />
          <Area
            type="monotone"
            dataKey="total_seconds"
            stroke="#3B82F6"
            strokeWidth={2.5}
            fill="url(#blueGrad)"
            dot={{ fill: '#3B82F6', r: 4, strokeWidth: 0 }}
            activeDot={{ r: 6, fill: '#60A5FA' }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
