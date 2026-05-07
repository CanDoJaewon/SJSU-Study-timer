'use client'
import { useState } from 'react'
import { Star, X, Loader2, BookOpen } from 'lucide-react'
import { SUBJECTS } from '@/lib/utils'

interface FocusRatingModalProps {
  duration: number
  subject: string
  onSave: (rating: number, notes: string) => Promise<void>
  onDiscard: () => void
}

export default function FocusRatingModal({ duration, subject, onSave, onDiscard }: FocusRatingModalProps) {
  const [rating, setRating] = useState(0)
  const [hovered, setHovered] = useState(0)
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)

  const minutes = Math.floor(duration / 60)
  const seconds = duration % 60

  const handleSave = async () => {
    setSaving(true)
    await onSave(rating, notes)
    setSaving(false)
  }

  const labels = ['', 'Very Distracted', 'Somewhat Focused', 'Focused', 'Very Focused', 'In the Zone! 🔥']

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 px-4">
      <div className="w-full max-w-md glass rounded-3xl p-8 shadow-glass animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">Session Complete! 🎉</h2>
          <button onClick={onDiscard} className="text-slate-500 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Duration summary */}
        <div className="glass-gold rounded-2xl p-4 mb-6 text-center">
          <div className="text-3xl font-bold text-gradient-gold mb-0.5">
            {minutes}m {seconds}s
          </div>
          <div className="text-slate-400 text-sm flex items-center justify-center gap-1.5">
            <BookOpen size={13} />
            {subject}
          </div>
        </div>

        {/* Focus rating */}
        <div className="mb-6">
          <p className="text-sm font-medium text-slate-300 mb-3 text-center">
            How focused were you?
          </p>
          <div className="flex justify-center gap-2 mb-2">
            {[1, 2, 3, 4, 5].map(n => (
              <button
                key={n}
                id={`star-${n}`}
                onClick={() => setRating(n)}
                onMouseEnter={() => setHovered(n)}
                onMouseLeave={() => setHovered(0)}
                className="star-btn"
              >
                <Star
                  size={32}
                  className={`transition-colors duration-150 ${
                    n <= (hovered || rating)
                      ? 'text-gold-400 fill-gold-400'
                      : 'text-slate-600'
                  }`}
                />
              </button>
            ))}
          </div>
          {(hovered || rating) > 0 && (
            <p className="text-center text-sm text-gold-400 h-5">
              {labels[hovered || rating]}
            </p>
          )}
        </div>

        {/* Notes */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-slate-300 mb-2" htmlFor="session-notes">
            Notes (optional)
          </label>
          <textarea
            id="session-notes"
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="What did you study? Any thoughts..."
            rows={2}
            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-slate-600 focus:outline-none focus:border-gold-500/50 resize-none text-sm transition-all"
          />
        </div>

        <div className="flex gap-3">
          <button
            onClick={onDiscard}
            className="flex-1 py-3 rounded-xl glass text-slate-400 text-sm font-medium hover:text-white transition-colors"
          >
            Discard
          </button>
          <button
            id="save-session-btn"
            onClick={handleSave}
            disabled={saving || rating === 0}
            className="flex-1 py-3 rounded-xl bg-gradient-gold text-navy-900 text-sm font-bold hover:opacity-90 disabled:opacity-40 transition-all flex items-center justify-center gap-2 shadow-gold-sm"
          >
            {saving ? <><Loader2 size={14} className="animate-spin" /> Saving...</> : 'Save Session'}
          </button>
        </div>
      </div>
    </div>
  )
}
