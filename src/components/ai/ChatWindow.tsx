'use client'
import { ChatMessage } from '@/types'
import { Bot, User } from 'lucide-react'
import { useEffect, useRef } from 'react'

interface ChatWindowProps {
  messages: ChatMessage[]
  isTyping: boolean
}

export default function ChatWindow({ messages, isTyping }: ChatWindowProps) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6 chat-messages" id="chat-window">
      {messages.length === 0 && !isTyping && (
        <div className="flex flex-col items-center justify-center h-full text-center py-16">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-emerald-500/5 border border-emerald-500/20 flex items-center justify-center mb-4">
            <Bot size={28} className="text-emerald-400" />
          </div>
          <h3 className="text-white font-semibold mb-2">Your AI Study Coach</h3>
          <p className="text-slate-400 text-sm max-w-xs leading-relaxed">
            I analyze your study patterns and give personalized advice to help you study smarter.
          </p>
          <div className="mt-6 grid grid-cols-1 gap-2 w-full max-w-xs">
            {[
              'How can I improve my focus?',
              'Analyze my study habits',
              'Suggest a study schedule',
              'Best study techniques for me?',
            ].map(prompt => (
              <div key={prompt} className="glass text-sm text-slate-400 px-4 py-2.5 rounded-xl text-left cursor-pointer hover:text-white hover:bg-white/8 transition-all">
                {prompt}
              </div>
            ))}
          </div>
        </div>
      )}

      {messages.map(msg => (
        <div
          key={msg.id}
          className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} animate-fade-in`}
        >
          {/* Avatar */}
          <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 ${
            msg.role === 'user'
              ? 'bg-gradient-gold shadow-gold-sm'
              : 'bg-gradient-to-br from-emerald-500/20 to-emerald-500/5 border border-emerald-500/20'
          }`}>
            {msg.role === 'user'
              ? <User size={14} className="text-white" />
              : <Bot size={14} className="text-emerald-400" />
            }
          </div>

          {/* Bubble */}
          <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
            msg.role === 'user'
              ? 'bg-gradient-gold text-navy-900 font-medium rounded-tr-sm'
              : 'glass text-slate-200 rounded-tl-sm'
          }`}>
            {msg.content.split('\n').map((line, i) => (
              <span key={i}>
                {line}
                {i < msg.content.split('\n').length - 1 && <br />}
              </span>
            ))}
            <div className={`text-xs mt-1.5 ${msg.role === 'user' ? 'text-navy-900/50 text-right' : 'text-slate-600'}`}>
              {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
        </div>
      ))}

      {/* Typing indicator */}
      {isTyping && (
        <div className="flex gap-3 animate-fade-in">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center bg-gradient-to-br from-emerald-500/20 to-emerald-500/5 border border-emerald-500/20 flex-shrink-0">
            <Bot size={14} className="text-emerald-400" />
          </div>
          <div className="glass px-4 py-3 rounded-2xl rounded-tl-sm">
            <div className="flex gap-1.5 items-center h-4">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-typing-dot" />
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-typing-dot" />
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-typing-dot" />
            </div>
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  )
}
