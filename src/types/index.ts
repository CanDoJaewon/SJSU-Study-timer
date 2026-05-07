export interface Profile {
  id: string
  nickname: string
  major: string
  year: 'Freshman' | 'Sophomore' | 'Junior' | 'Senior' | 'Graduate'
  avatar_url: string | null
  total_study_seconds: number
  created_at: string
  updated_at: string
}

export interface StudySession {
  id: string
  user_id: string
  subject: string
  duration_seconds: number
  focus_rating: number | null
  notes: string | null
  started_at: string
  ended_at: string
  created_at: string
}

export interface LeaderboardEntry {
  id: string
  nickname: string
  major: string
  year: string
  avatar_url: string | null
  total_seconds: number
  session_count: number
  avg_focus: number
  rank: number
}

export interface DailyStats {
  date: string
  total_seconds: number
  session_count: number
  avg_focus: number
}

export interface WeeklyStats {
  week_start: string
  total_seconds: number
  session_count: number
}

export type TimerMode = 'focus' | 'shortBreak' | 'longBreak'
export type TimerStatus = 'idle' | 'running' | 'paused' | 'finished'

export interface TimerConfig {
  focus: number
  shortBreak: number
  longBreak: number
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}
