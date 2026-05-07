'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { BookOpen, User, GraduationCap, Briefcase, Loader2, ChevronRight } from 'lucide-react'
import { MAJORS } from '@/lib/utils'

const YEARS = ['Freshman', 'Sophomore', 'Junior', 'Senior', 'Graduate'] as const

export default function SetupPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [nickname, setNickname] = useState('')
  const [year, setYear] = useState('')
  const [major, setMajor] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!nickname || !year || !major) { setError('Please fill in all fields.'); return }
    if (nickname.length < 2) { setError('Nickname must be at least 2 characters.'); return }

    setLoading(true)
    setError('')
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }

    const { error: insertError } = await supabase.from('profiles').insert({
      id: user.id,
      nickname,
      year,
      major,
    })

    if (insertError) {
      if (insertError.code === '23505') setError('That nickname is already taken. Try another!')
      else setError(insertError.message)
      setLoading(false)
    } else {
      router.push('/timer')
    }
  }

  return (
    <div className="bg-animated min-h-screen flex items-center justify-center px-4">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-gold-500/8 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-sjsu-blue/10 blur-3xl" />
      </div>

      <div className="w-full max-w-lg relative z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-gold shadow-gold mb-4">
            <BookOpen size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-1">Set Up Your Profile</h1>
          <p className="text-slate-400 text-sm">Tell us about yourself to personalize your experience</p>
        </div>

        {/* Progress */}
        <div className="flex items-center gap-2 mb-8">
          {[1,2,3].map(i => (
            <div key={i} className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${i <= step ? 'bg-gradient-gold' : 'bg-white/10'}`} />
          ))}
        </div>

        <form onSubmit={handleSubmit} className="glass p-8 rounded-3xl shadow-glass space-y-6">
          {/* Step 1: Nickname */}
          <div className={`transition-all duration-300 ${step >= 1 ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
            <label className="flex items-center gap-2 text-sm font-medium text-slate-300 mb-2" htmlFor="nickname">
              <User size={14} className="text-gold-400" />
              Choose a Nickname
            </label>
            <input
              id="nickname"
              type="text"
              value={nickname}
              onChange={e => { setNickname(e.target.value); if (step < 2 && e.target.value.length >= 2) setStep(2) }}
              placeholder="e.g. SpartanCoder"
              maxLength={20}
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-slate-600 focus:outline-none focus:border-gold-500/50 focus:ring-1 focus:ring-gold-500/30 transition-all"
            />
            <p className="text-xs text-slate-600 mt-1.5">This is how you&apos;ll appear on the leaderboard.</p>
          </div>

          {/* Step 2: Year */}
          <div className={`transition-all duration-300 ${step >= 2 ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
            <label className="flex items-center gap-2 text-sm font-medium text-slate-300 mb-3" htmlFor="year">
              <GraduationCap size={14} className="text-gold-400" />
              Academic Year
            </label>
            <div className="grid grid-cols-3 gap-2" id="year">
              {YEARS.map(y => (
                <button
                  key={y}
                  type="button"
                  onClick={() => { setYear(y); if (step < 3) setStep(3) }}
                  className={`py-2.5 px-3 rounded-xl text-sm font-medium transition-all duration-200 border ${
                    year === y
                      ? 'bg-gradient-gold text-navy-900 border-gold-500/50 shadow-gold-sm'
                      : 'glass text-slate-300 border-white/10 hover:border-white/20'
                  }`}
                >
                  {y}
                </button>
              ))}
            </div>
          </div>

          {/* Step 3: Major */}
          <div className={`transition-all duration-300 ${step >= 3 ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
            <label className="flex items-center gap-2 text-sm font-medium text-slate-300 mb-2" htmlFor="major">
              <Briefcase size={14} className="text-gold-400" />
              Major
            </label>
            <select
              id="major"
              value={major}
              onChange={e => setMajor(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-navy-800 border border-white/10 text-white focus:outline-none focus:border-gold-500/50 focus:ring-1 focus:ring-gold-500/30 transition-all appearance-none"
            >
              <option value="" className="text-slate-600">Select your major...</option>
              {MAJORS.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>

          {error && (
            <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-sm">
              {error}
            </div>
          )}

          <button
            id="setup-submit-btn"
            type="submit"
            disabled={loading || step < 3 || !nickname || !year || !major}
            className="w-full py-3.5 rounded-xl bg-gradient-gold text-navy-900 font-bold text-sm hover:opacity-90 disabled:opacity-40 transition-all duration-200 shadow-gold-sm hover:shadow-gold flex items-center justify-center gap-2"
          >
            {loading ? (
              <><Loader2 size={16} className="animate-spin" /> Creating profile...</>
            ) : (
              <>Start Studying <ChevronRight size={16} /></>
            )}
          </button>
        </form>
      </div>
    </div>
  )
}
