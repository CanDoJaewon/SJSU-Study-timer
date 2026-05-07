'use client'

interface FocusHeatmapProps {
  matrix: number[][]
  days: string[]
}

const HOURS = Array.from({ length: 24 }, (_, i) => {
  if (i === 0) return '12a'
  if (i < 12) return `${i}a`
  if (i === 12) return '12p'
  return `${i - 12}p`
})

export default function FocusHeatmap({ matrix, days }: FocusHeatmapProps) {
  const maxVal = Math.max(...matrix.flatMap(row => row), 0.001)

  const getColor = (val: number) => {
    if (val === 0) return 'rgba(255,255,255,0.03)'
    const intensity = Math.min(val / maxVal, 1)
    if (intensity < 0.25) return `rgba(232,160,32,${0.15 + intensity * 0.4})`
    if (intensity < 0.5)  return `rgba(232,160,32,${0.35 + intensity * 0.4})`
    if (intensity < 0.75) return `rgba(232,160,32,${0.55 + intensity * 0.3})`
    return `rgba(232,160,32,${0.75 + intensity * 0.25})`
  }

  return (
    <div className="glass rounded-2xl p-6">
      <h3 className="text-sm font-semibold text-slate-300 mb-1">Study Heatmap</h3>
      <p className="text-xs text-slate-500 mb-4">Hour of day × Day of week intensity</p>

      <div className="overflow-x-auto">
        <div className="min-w-[500px]">
          {/* Hour labels */}
          <div className="flex gap-px mb-1 ml-9">
            {HOURS.map((h, i) => (
              <div key={i} className="flex-1 text-center text-slate-600" style={{ fontSize: 8 }}>
                {i % 3 === 0 ? h : ''}
              </div>
            ))}
          </div>

          {/* Grid */}
          {days.map((day, di) => (
            <div key={day} className="flex items-center gap-px mb-px">
              <span className="text-slate-600 text-xs w-8 text-right mr-1">{day}</span>
              {matrix[di].map((val, hi) => (
                <div
                  key={hi}
                  className="heatmap-cell flex-1 relative group"
                  style={{
                    height: 18,
                    background: getColor(val),
                    border: '1px solid rgba(255,255,255,0.02)',
                  }}
                  title={`${day} ${HOURS[hi]}: ${val.toFixed(1)}h`}
                >
                  {/* Tooltip */}
                  {val > 0 && (
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 rounded-lg bg-navy-800 text-white text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-10 pointer-events-none border border-white/10">
                      {day} {HOURS[hi]}: {val.toFixed(1)}h
                    </div>
                  )}
                </div>
              ))}
            </div>
          ))}

          {/* Legend */}
          <div className="flex items-center gap-2 mt-3 justify-end">
            <span className="text-slate-600 text-xs">Less</span>
            {[0, 0.25, 0.5, 0.75, 1].map(i => (
              <div
                key={i}
                className="w-3 h-3 rounded-sm"
                style={{ background: i === 0 ? 'rgba(255,255,255,0.03)' : `rgba(232,160,32,${0.2 + i * 0.8})` }}
              />
            ))}
            <span className="text-slate-600 text-xs">More</span>
          </div>
        </div>
      </div>
    </div>
  )
}
