import { StudySession, DailyStats, WeeklyStats } from '@/types'
import { format, subDays, startOfDay, endOfDay, startOfWeek, endOfWeek } from 'date-fns'

export function formatSeconds(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  if (h > 0) return `${h}h ${m}m`
  if (m > 0) return `${m}m ${s}s`
  return `${s}s`
}

export function formatHours(seconds: number): string {
  const hours = seconds / 3600
  return hours.toFixed(1) + 'h'
}

export function getDailyStats(sessions: StudySession[], days: number = 7): DailyStats[] {
  const result: DailyStats[] = []
  for (let i = days - 1; i >= 0; i--) {
    const date = subDays(new Date(), i)
    const dateStr = format(date, 'yyyy-MM-dd')
    const daySessions = sessions.filter(s => {
      const sessionDate = format(new Date(s.started_at), 'yyyy-MM-dd')
      return sessionDate === dateStr
    })
    result.push({
      date: format(date, 'EEE'),
      total_seconds: daySessions.reduce((sum, s) => sum + s.duration_seconds, 0),
      session_count: daySessions.length,
      avg_focus: daySessions.length
        ? daySessions.filter(s => s.focus_rating).reduce((sum, s) => sum + (s.focus_rating || 0), 0) /
          daySessions.filter(s => s.focus_rating).length || 0
        : 0,
    })
  }
  return result
}

export function getWeeklyStats(sessions: StudySession[], weeks: number = 4): WeeklyStats[] {
  const result: WeeklyStats[] = []
  for (let i = weeks - 1; i >= 0; i--) {
    const weekStart = startOfWeek(subDays(new Date(), i * 7))
    const weekEnd = endOfWeek(subDays(new Date(), i * 7))
    const weekSessions = sessions.filter(s => {
      const d = new Date(s.started_at)
      return d >= weekStart && d <= weekEnd
    })
    result.push({
      week_start: format(weekStart, 'MMM d'),
      total_seconds: weekSessions.reduce((sum, s) => sum + s.duration_seconds, 0),
      session_count: weekSessions.length,
    })
  }
  return result
}

export function getHeatmapData(sessions: StudySession[]) {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const matrix: number[][] = Array(7).fill(null).map(() => Array(24).fill(0))

  sessions.forEach(s => {
    const d = new Date(s.started_at)
    const day = d.getDay()
    const hour = d.getHours()
    matrix[day][hour] += s.duration_seconds / 3600
  })

  return { days, matrix }
}

export function calcProductivityScore(sessions: StudySession[]): number {
  if (!sessions.length) return 0
  const totalHours = sessions.reduce((sum, s) => sum + s.duration_seconds, 0) / 3600
  const avgFocus = sessions.filter(s => s.focus_rating).length
    ? sessions.filter(s => s.focus_rating).reduce((sum, s) => sum + (s.focus_rating || 0), 0) /
      sessions.filter(s => s.focus_rating).length
    : 3
  const score = Math.min(100, (totalHours * 2 + avgFocus * 10))
  return Math.round(score)
}

export function getTodaySeconds(sessions: StudySession[]): number {
  const today = format(new Date(), 'yyyy-MM-dd')
  return sessions
    .filter(s => format(new Date(s.started_at), 'yyyy-MM-dd') === today)
    .reduce((sum, s) => sum + s.duration_seconds, 0)
}

export function getThisWeekSeconds(sessions: StudySession[]): number {
  const weekStart = startOfWeek(new Date())
  return sessions
    .filter(s => new Date(s.started_at) >= weekStart)
    .reduce((sum, s) => sum + s.duration_seconds, 0)
}

export function getThisMonthSeconds(sessions: StudySession[]): number {
  const now = new Date()
  return sessions
    .filter(s => {
      const d = new Date(s.started_at)
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
    })
    .reduce((sum, s) => sum + s.duration_seconds, 0)
}

export const MAJORS = [
  'Computer Science', 'Computer Engineering', 'Software Engineering',
  'Electrical Engineering', 'Mechanical Engineering', 'Civil Engineering',
  'Business Administration', 'Accounting', 'Finance', 'Marketing',
  'Biology', 'Chemistry', 'Physics', 'Mathematics', 'Statistics',
  'Psychology', 'Sociology', 'Political Science', 'Economics',
  'Nursing', 'Kinesiology', 'Art', 'Music', 'English', 'Communication Studies',
  'Justice Studies', 'Social Work', 'Education', 'Other'
]

export const SUBJECTS = [
  'CS / Programming', 'Mathematics', 'Physics', 'Chemistry', 'Biology',
  'History', 'Economics', 'Psychology', 'Writing / Essays',
  'Research', 'Group Project', 'Exam Prep', 'Other'
]
