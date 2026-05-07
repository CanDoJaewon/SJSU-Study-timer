'use client'
import { useState, useRef } from 'react'
import { Send, Loader2 } from 'lucide-react'

interface ChatInputProps {
  onSend: (msg: string) => void
  disabled: boolean
}

const SUGGESTED = [
  'How can I improve my focus?',
  'Analyze my study habits',
  'Suggest a study schedule',
  'Best study techniques for me?',
]

export default function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [value, setValue] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const handleSend = () => {
    const msg = value.trim()
    if (!msg || disabled) return
    onSend(msg)
    setValue('')
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue(e.target.value)
    const ta = textareaRef.current
    if (ta) {
      ta.style.height = 'auto'
      ta.style.height = Math.min(ta.scrollHeight, 120) + 'px'
    }
  }

  return (
    <div className="p-4 border-t border-white/5">
      {/* Suggested prompts (only when empty) */}
      {!value && (
        <div className="flex gap-2 mb-3 overflow-x-auto pb-1 scrollbar-none">
          {SUGGESTED.map(s => (
            <button
              key={s}
              onClick={() => { setValue(s); textareaRef.current?.focus() }}
              disabled={disabled}
              className="flex-shrink-0 px-3 py-1.5 glass rounded-xl text-xs text-slate-400 hover:text-white hover:bg-white/8 transition-all disabled:opacity-40"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input row */}
      <div className="flex gap-3 items-end">
        <textarea
          ref={textareaRef}
          id="chat-input"
          value={value}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          placeholder="Ask your AI coach anything..."
          disabled={disabled}
          rows={1}
          className="flex-1 px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/20 resize-none text-sm disabled:opacity-50 transition-all leading-relaxed"
          style={{ minHeight: 48, maxHeight: 120 }}
        />
        <button
          id="chat-send-btn"
          onClick={handleSend}
          disabled={disabled || !value.trim()}
          className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center text-white shadow-lg hover:opacity-90 disabled:opacity-40 transition-all flex-shrink-0 hover:scale-105 active:scale-95"
        >
          {disabled
            ? <Loader2 size={18} className="animate-spin" />
            : <Send size={18} />
          }
        </button>
      </div>
      <p className="text-center text-xs text-slate-700 mt-2">
        Press Enter to send · Shift+Enter for newline
      </p>
    </div>
  )
}
