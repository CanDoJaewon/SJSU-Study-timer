'use client'
import { TimerMode, TimerStatus } from '@/types'

interface TimerDisplayProps {
  timeLeft: number
  totalTime: number
  status: TimerStatus
  mode: TimerMode
}

const MODE_COLORS: Record<TimerMode, { stroke: string; glow: string; label: string }> = {
  focus:      { stroke: '#E8A020', glow: 'rgba(232,160,32,0.4)',  label: 'Focus Time' },
  shortBreak: { stroke: '#34D399', glow: 'rgba(52,211,153,0.4)',  label: 'Short Break' },
  longBreak:  { stroke: '#60A5FA', glow: 'rgba(96,165,250,0.4)',  label: 'Long Break' },
}

export default function TimerDisplay({ timeLeft, totalTime, status, mode }: TimerDisplayProps) {
  const size = 280
  const strokeWidth = 10
  const radius = (size - strokeWidth * 2) / 2
  const circumference = 2 * Math.PI * radius
  const progress = totalTime > 0 ? (timeLeft / totalTime) : 1
  const strokeDashoffset = circumference * (1 - progress)

  const minutes = Math.floor(timeLeft / 60)
  const seconds = timeLeft % 60
  const timeStr = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`

  const { stroke, glow, label } = MODE_COLORS[mode]

  return (
    <div className={`relative flex items-center justify-center ${status === 'running' ? 'timer-running' : ''}`}>
      {/* Outer glow ring */}
      <div
        className="absolute rounded-full opacity-20 blur-2xl transition-all duration-1000"
        style={{
          width: size + 40,
          height: size + 40,
          background: `radial-gradient(circle, ${glow} 0%, transparent 70%)`,
          opacity: status === 'running' ? 0.3 : 0.1,
        }}
      />

      <svg width={size} height={size} className="timer-ring">
        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          className="timer-ring-track"
          strokeWidth={strokeWidth}
        />
        {/* Progress */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          className="timer-ring-progress"
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          style={{
            filter: status === 'running' ? `drop-shadow(0 0 8px ${glow})` : 'none',
            transition: 'stroke-dashoffset 1s linear, filter 0.5s ease',
          }}
        />
      </svg>

      {/* Center content */}
      <div className="absolute flex flex-col items-center gap-1 select-none">
        <span className="text-xs font-medium tracking-widest uppercase"
          style={{ color: stroke, opacity: 0.8 }}>
          {label}
        </span>
        <span className="text-6xl font-bold text-white font-mono tracking-tight leading-none">
          {timeStr}
        </span>
        {status === 'running' && (
          <div className="flex gap-1 mt-2">
            {[0,1,2].map(i => (
              <div
                key={i}
                className="w-1.5 h-1.5 rounded-full"
                style={{ background: stroke, animation: `pulse 1.4s ease-in-out ${i * 0.2}s infinite` }}
              />
            ))}
          </div>
        )}
        {status === 'paused' && (
          <span className="text-xs text-slate-500 mt-1">PAUSED</span>
        )}
        {status === 'finished' && (
          <span className="text-xs font-semibold text-emerald-400 mt-1">✓ COMPLETE</span>
        )}
      </div>
    </div>
  )
}
