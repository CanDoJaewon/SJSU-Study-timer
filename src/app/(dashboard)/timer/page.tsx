'use client'
export const dynamic = 'force-dynamic'
import { useState, useEffect, useRef, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { TimerMode, TimerStatus, TimerConfig } from '@/types'
import { SUBJECTS } from '@/lib/utils'
import TimerDisplay from '@/components/timer/TimerDisplay'
import TimerControls from '@/components/timer/TimerControls'
import FocusRatingModal from '@/components/timer/FocusRatingModal'
import { Settings, Coffee, Zap, BarChart2, PenLine } from 'lucide-react'
import { formatSeconds } from '@/lib/utils'

const DEFAULT_CONFIG: TimerConfig = { focus: 25, shortBreak: 5, longBreak: 15 }

const MODE_LABELS: Record<TimerMode, string> = {
  focus: 'Focus',
  shortBreak: 'Short Break',
  longBreak: 'Long Break',
}

export default function TimerPage() {
  const [config, setConfig] = useState<TimerConfig>(DEFAULT_CONFIG)
  const [mode, setMode] = useState<TimerMode>('focus')
  const [status, setStatus] = useState<TimerStatus>('idle')
  const [timeLeft, setTimeLeft] = useState(DEFAULT_CONFIG.focus * 60)
  const [subject, setSubject] = useState('General')
  const [isCustomSubject, setIsCustomSubject] = useState(false)
  const [customSubjectText, setCustomSubjectText] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [sessionStart, setSessionStart] = useState<Date | null>(null)
  const [elapsed, setElapsed] = useState(0)
  const [todayTotal, setTodayTotal] = useState(0)
  const [pomodoroCount, setPomodoroCount] = useState(0)
  const [showSettings, setShowSettings] = useState(false)
  // Track raw string values for duration inputs so users can clear and retype
  const [editingConfig, setEditingConfig] = useState<Record<TimerMode, string>>({
    focus: String(DEFAULT_CONFIG.focus),
    shortBreak: String(DEFAULT_CONFIG.shortBreak),
    longBreak: String(DEFAULT_CONFIG.longBreak),
  })
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const supabase = createClient()

  const totalTime = config[mode] * 60

  // Fetch today's total on mount
  useEffect(() => {
    const fetchToday = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const today = new Date(); today.setHours(0,0,0,0)
      const { data } = await supabase
        .from('study_sessions')
        .select('duration_seconds')
        .eq('user_id', user.id)
        .gte('started_at', today.toISOString())
      if (data) setTodayTotal(data.reduce((s, r) => s + r.duration_seconds, 0))
    }
    fetchToday()
  }, [])

  // Timer tick
  useEffect(() => {
    if (status === 'running') {
      intervalRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) {
            clearInterval(intervalRef.current!)
            setStatus('finished')
            if (mode === 'focus') {
              setShowModal(true)
              setPomodoroCount(c => c + 1)
            }
            return 0
          }
          setElapsed(e => e + 1)
          return t - 1
        })
      }, 1000)
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [status, mode])

  const switchMode = (m: TimerMode) => {
    setMode(m)
    setStatus('idle')
    setTimeLeft(config[m] * 60)
    setElapsed(0)
    setSessionStart(null)
  }

  const handleStart = () => {
    if (status === 'idle' || status === 'paused') {
      if (!sessionStart) setSessionStart(new Date())
      setStatus('running')
    }
  }

  const handlePause = () => setStatus('paused')

  const handleStop = () => {
    if (status === 'idle') return
    setStatus('finished')
    if (mode === 'focus' && elapsed > 30) setShowModal(true)
    else handleReset()
  }

  const handleReset = () => {
    setStatus('idle')
    setTimeLeft(config[mode] * 60)
    setElapsed(0)
    setSessionStart(null)
    setShowModal(false)
  }

  const handleSaveSession = async (rating: number, notes: string) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user || !sessionStart || elapsed < 1) { handleReset(); return }

    const endTime = new Date()
    await supabase.from('study_sessions').insert({
      user_id: user.id,
      subject,
      duration_seconds: elapsed,
      focus_rating: rating,
      notes: notes || null,
      started_at: sessionStart.toISOString(),
      ended_at: endTime.toISOString(),
    })

    setTodayTotal(t => t + elapsed)
    handleReset()
  }

  return (
    <div className="bg-animated min-h-screen p-6 lg:p-10">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Study Timer</h1>
            <p className="text-slate-400 text-sm mt-0.5">
              Today: <span className="text-gold-400 font-semibold">{formatSeconds(todayTotal)}</span>
              {pomodoroCount > 0 && <span className="ml-3">🍅 ×{pomodoroCount}</span>}
            </p>
          </div>
          <button
            id="settings-btn"
            onClick={() => setShowSettings(v => !v)}
            className="w-10 h-10 glass rounded-xl flex items-center justify-center text-slate-400 hover:text-white transition-colors"
          >
            <Settings size={18} />
          </button>
        </div>

        {/* Settings panel */}
        {showSettings && (
          <div className="glass rounded-2xl p-6 mb-6 animate-slide-up">
            <h3 className="text-sm font-semibold text-slate-300 mb-4">Timer Duration (minutes)</h3>
            <div className="grid grid-cols-3 gap-4">
              {(['focus', 'shortBreak', 'longBreak'] as TimerMode[]).map(m => (
                <div key={m}>
                  <label className="text-xs text-slate-500 mb-1.5 block">{MODE_LABELS[m]}</label>
                  <input
                    type="number"
                    min={1}
                    max={120}
                    value={editingConfig[m]}
                    onChange={e => {
                      const raw = e.target.value
                      setEditingConfig(ec => ({ ...ec, [m]: raw }))
                      // Also live-update the timer if the value is a valid number
                      const num = Number(raw)
                      if (raw !== '' && !isNaN(num) && num >= 1 && num <= 120) {
                        setConfig(c => ({ ...c, [m]: num }))
                        if (mode === m && status === 'idle') setTimeLeft(num * 60)
                      }
                    }}
                    onBlur={() => {
                      const num = Number(editingConfig[m])
                      const valid = (!editingConfig[m] || isNaN(num) || num < 1) ? 1 : Math.min(120, num)
                      setConfig(c => ({ ...c, [m]: valid }))
                      setEditingConfig(ec => ({ ...ec, [m]: String(valid) }))
                      if (mode === m && status === 'idle') setTimeLeft(valid * 60)
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-gold-500/50"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Mode tabs */}
        <div className="flex gap-2 glass p-1.5 rounded-2xl mb-8">
          {([
            { m: 'focus' as TimerMode, icon: Zap, label: 'Focus' },
            { m: 'shortBreak' as TimerMode, icon: Coffee, label: 'Short Break' },
            { m: 'longBreak' as TimerMode, icon: Coffee, label: 'Long Break' },
          ]).map(({ m, icon: Icon, label }) => (
            <button
              key={m}
              id={`mode-${m}`}
              onClick={() => switchMode(m)}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                mode === m
                  ? 'bg-gradient-gold text-navy-900 shadow-gold-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Icon size={14} />
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>

        {/* Subject selector */}
        <div className="glass rounded-2xl p-4 mb-8">
          <label className="text-xs text-slate-500 mb-2 block">Studying:</label>
          <div className="flex flex-wrap gap-2">
            {SUBJECTS.filter(s => s !== 'Other').map(s => (
              <button
                key={s}
                id={`subject-${s.replace(/\s+/g, '-').toLowerCase()}`}
                onClick={() => {
                  setSubject(s)
                  setIsCustomSubject(false)
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all duration-150 ${
                  subject === s && !isCustomSubject
                    ? 'bg-gold-500/20 text-gold-400 border border-gold-500/30'
                    : 'glass text-slate-400 hover:text-white border border-transparent'
                }`}
              >
                {s}
              </button>
            ))}
            {/* Others button */}
            <button
              id="subject-others"
              onClick={() => {
                setIsCustomSubject(true)
                setSubject(customSubjectText || 'Other')
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all duration-150 flex items-center gap-1 ${
                isCustomSubject
                  ? 'bg-gold-500/20 text-gold-400 border border-gold-500/30'
                  : 'glass text-slate-400 hover:text-white border border-transparent'
              }`}
            >
              <PenLine size={12} />
              Others
            </button>
          </div>
          {/* Custom subject input */}
          {isCustomSubject && (
            <div className="mt-3 animate-slide-up">
              <input
                id="custom-subject-input"
                type="text"
                placeholder="Type your subject..."
                value={customSubjectText}
                onChange={e => {
                  setCustomSubjectText(e.target.value)
                  setSubject(e.target.value || 'Other')
                }}
                autoFocus
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-gold-500/30 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-gold-500/50 transition-colors"
              />
            </div>
          )}
        </div>

        {/* Timer */}
        <div className="flex flex-col items-center gap-8">
          <TimerDisplay
            timeLeft={timeLeft}
            totalTime={totalTime}
            status={status}
            mode={mode}
          />
          <TimerControls
            status={status}
            onStart={handleStart}
            onPause={handlePause}
            onStop={handleStop}
            onReset={handleReset}
          />
        </div>

        {/* Session info */}
        {status !== 'idle' && (
          <div className="mt-8 glass rounded-2xl p-4 text-center animate-fade-in">
            <div className="text-sm text-slate-400">
              Elapsed: <span className="text-gold-400 font-semibold">{formatSeconds(elapsed)}</span>
              {sessionStart && (
                <span className="ml-4">
                  Started: {sessionStart.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Focus Rating Modal */}
      {showModal && (
        <FocusRatingModal
          duration={elapsed}
          subject={subject}
          onSave={handleSaveSession}
          onDiscard={handleReset}
        />
      )}
    </div>
  )
}
