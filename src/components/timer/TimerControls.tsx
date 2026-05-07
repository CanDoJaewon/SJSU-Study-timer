'use client'
import { Play, Pause, Square, RotateCcw } from 'lucide-react'
import { TimerStatus } from '@/types'

interface TimerControlsProps {
  status: TimerStatus
  onStart: () => void
  onPause: () => void
  onStop: () => void
  onReset: () => void
}

export default function TimerControls({ status, onStart, onPause, onStop, onReset }: TimerControlsProps) {
  return (
    <div className="flex items-center gap-4">
      {/* Reset */}
      <button
        id="timer-reset-btn"
        onClick={onReset}
        className="w-12 h-12 rounded-full glass flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-all duration-200"
        title="Reset"
      >
        <RotateCcw size={18} />
      </button>

      {/* Play / Pause (main) */}
      {status === 'running' ? (
        <button
          id="timer-pause-btn"
          onClick={onPause}
          className="w-20 h-20 rounded-full bg-gradient-gold shadow-gold hover:shadow-gold hover:opacity-90 flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95"
        >
          <Pause size={28} className="text-white fill-white" />
        </button>
      ) : (
        <button
          id="timer-start-btn"
          onClick={onStart}
          disabled={status === 'finished'}
          className="w-20 h-20 rounded-full bg-gradient-gold shadow-gold hover:shadow-gold hover:opacity-90 flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Play size={28} className="text-white fill-white ml-1" />
        </button>
      )}

      {/* Stop */}
      <button
        id="timer-stop-btn"
        onClick={onStop}
        disabled={status === 'idle'}
        className="w-12 h-12 rounded-full glass flex items-center justify-center text-slate-400 hover:text-red-400 hover:bg-red-500/10 disabled:opacity-30 transition-all duration-200"
        title="Stop & Save"
      >
        <Square size={18} />
      </button>
    </div>
  )
}
