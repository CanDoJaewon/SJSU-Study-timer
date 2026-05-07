'use client'
export const dynamic = 'force-dynamic'
import { useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { ChatMessage, StudySession } from '@/types'
import ChatWindow from '@/components/ai/ChatWindow'
import ChatInput from '@/components/ai/ChatInput'
import { Bot, Sparkles, BarChart2, Clock } from 'lucide-react'
import { formatSeconds, getTodaySeconds, getThisWeekSeconds } from '@/lib/utils'
import { useEffect } from 'react'

export default function AiCoachPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isTyping, setIsTyping] = useState(false)
  const [sessions, setSessions] = useState<StudySession[]>([])
  const [profile, setProfile] = useState<{ nickname: string; major: string; year: string } | null>(null)
  const supabase = createClient()

  useEffect(() => {
    const fetchContext = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const [{ data: prof }, { data: sess }] = await Promise.all([
        supabase.from('profiles').select('nickname, major, year').eq('id', user.id).single(),
        supabase.from('study_sessions').select('*').eq('user_id', user.id)
          .gte('started_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())
          .order('started_at', { ascending: false })
      ])

      setProfile(prof)
      setSessions(sess || [])
    }
    fetchContext()
  }, [])

  const buildContext = () => {
    const todaySec = getTodaySeconds(sessions)
    const weekSec = getThisWeekSeconds(sessions)
    const avgFocus = sessions.filter(s => s.focus_rating).length
      ? (sessions.filter(s => s.focus_rating).reduce((sum, s) => sum + (s.focus_rating || 0), 0) /
         sessions.filter(s => s.focus_rating).length).toFixed(1)
      : 'N/A'
    const subjects = Array.from(new Set(sessions.map(s => s.subject))).join(', ') || 'None yet'
    const totalSessions = sessions.length
    const avgSessionMin = totalSessions > 0
      ? Math.round(sessions.reduce((s, r) => s + r.duration_seconds, 0) / totalSessions / 60)
      : 0

    return `
Student Profile:
- Name: ${profile?.nickname || 'Unknown'}
- Major: ${profile?.major || 'Unknown'}
- Year: ${profile?.year || 'Unknown'}

Study Statistics (last 30 days):
- Total sessions: ${totalSessions}
- Today's study time: ${formatSeconds(todaySec)}
- This week's study time: ${formatSeconds(weekSec)}
- Average session length: ${avgSessionMin} minutes
- Average focus rating: ${avgFocus}/5
- Subjects studied: ${subjects}
    `.trim()
  }

  const handleSend = useCallback(async (userMessage: string) => {
    const newUserMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: userMessage,
      timestamp: new Date(),
    }
    setMessages(prev => [...prev, newUserMsg])
    setIsTyping(true)

    try {
      const history = messages.map(m => ({ role: m.role, content: m.content }))
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          history,
          context: buildContext(),
        }),
      })

      if (!response.ok) throw new Error('API error')

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()
      let aiContent = ''

      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: '',
        timestamp: new Date(),
      }
      setMessages(prev => [...prev, aiMsg])
      setIsTyping(false)

      if (reader) {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          const chunk = decoder.decode(value, { stream: true })
          aiContent += chunk
          setMessages(prev =>
            prev.map(m => m.id === aiMsg.id ? { ...m, content: aiContent } : m)
          )
        }
      }
    } catch {
      setIsTyping(false)
      const errMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "Sorry, I couldn't connect to the AI service. Please check your GEMINI_API_KEY is set in .env.local.",
        timestamp: new Date(),
      }
      setMessages(prev => [...prev, errMsg])
    }
  }, [messages, sessions, profile])

  const todaySec = getTodaySeconds(sessions)
  const weekSec = getThisWeekSeconds(sessions)

  return (
    <div className="bg-animated min-h-screen flex flex-col">
      <div className="max-w-3xl mx-auto w-full flex flex-col flex-1 p-6 lg:p-10">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Bot size={22} className="text-emerald-400" />
            AI Study Coach
          </h1>
          <p className="text-slate-400 text-sm mt-0.5">
            Powered by Google Gemini · Personalized to your study data
          </p>
        </div>

        {/* Context chips */}
        {sessions.length > 0 && (
          <div className="flex gap-2 flex-wrap mb-4">
            <div className="flex items-center gap-1.5 px-3 py-1.5 glass rounded-xl text-xs text-slate-400">
              <Clock size={11} className="text-gold-400" />
              Today: <span className="text-gold-400 font-medium ml-1">{formatSeconds(todaySec)}</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 glass rounded-xl text-xs text-slate-400">
              <BarChart2 size={11} className="text-blue-400" />
              This week: <span className="text-blue-400 font-medium ml-1">{formatSeconds(weekSec)}</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 glass rounded-xl text-xs text-slate-400">
              <Sparkles size={11} className="text-emerald-400" />
              {sessions.length} sessions analyzed
            </div>
          </div>
        )}

        {/* Chat container */}
        <div className="flex-1 glass rounded-3xl flex flex-col overflow-hidden" style={{ minHeight: 500 }}>
          <ChatWindow messages={messages} isTyping={isTyping} />
          <ChatInput onSend={handleSend} disabled={isTyping} />
        </div>

        <p className="text-center text-xs text-slate-700 mt-3">
          AI responses are generated by Google Gemini and may not always be accurate.
        </p>
      </div>
    </div>
  )
}
