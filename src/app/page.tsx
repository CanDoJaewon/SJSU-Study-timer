'use client'
import Link from 'next/link'
import { BookOpen, BarChart2, Trophy, Bot, Clock, Users, TrendingUp, Sparkles } from 'lucide-react'

const features = [
  {
    icon: Clock,
    title: 'Smart Timer',
    desc: 'Pomodoro-based study timer with session tracking and focus ratings.',
    color: 'from-gold-500/20 to-gold-500/5',
    border: 'border-gold-500/20',
    iconColor: 'text-gold-400',
  },
  {
    icon: BarChart2,
    title: 'Analytics',
    desc: 'Visualize your study habits with charts, heatmaps, and productivity scores.',
    color: 'from-blue-500/20 to-blue-500/5',
    border: 'border-blue-500/20',
    iconColor: 'text-blue-400',
  },
  {
    icon: Trophy,
    title: 'Leaderboard',
    desc: 'Compete with fellow Spartans on weekly and monthly rankings.',
    color: 'from-purple-500/20 to-purple-500/5',
    border: 'border-purple-500/20',
    iconColor: 'text-purple-400',
  },
  {
    icon: Bot,
    title: 'AI Coach',
    desc: 'Get personalized study strategies powered by Google Gemini AI.',
    color: 'from-emerald-500/20 to-emerald-500/5',
    border: 'border-emerald-500/20',
    iconColor: 'text-emerald-400',
  },
]

const stats = [
  { label: 'Active Spartans', value: '500+', icon: Users },
  { label: 'Study Hours Logged', value: '12,000+', icon: Clock },
  { label: 'Avg Weekly Hours', value: '24h', icon: TrendingUp },
]

export default function HomePage() {
  return (
    <div className="bg-animated min-h-screen">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-gold flex items-center justify-center shadow-gold-sm">
              <BookOpen size={16} className="text-white" />
            </div>
            <span className="font-bold text-lg text-gradient-gold">SJSU Study Timer</span>
          </div>
          <Link
            href="/login"
            className="px-5 py-2 rounded-xl bg-gradient-gold text-navy-900 font-semibold text-sm hover:opacity-90 transition-all duration-200 shadow-gold-sm hover:shadow-gold"
          >
            Sign In →
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-6 text-center">
        <div className="max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-gold-500/20 text-gold-400 text-sm font-medium mb-8">
            <Sparkles size={14} />
            <span>Exclusively for SJSU Spartans</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
            <span className="text-white">Study Smarter,</span>
            <br />
            <span className="text-gradient-gold">Not Harder.</span>
          </h1>

          <p className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto mb-12 leading-relaxed">
            Track study hours, visualize your progress, compete with fellow Spartans,
            and get AI-powered coaching — all in one place.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/login"
              className="group px-8 py-4 rounded-2xl bg-gradient-gold text-navy-900 font-bold text-lg shadow-gold hover:shadow-gold hover:scale-105 transition-all duration-200"
            >
              Get Started Free
              <span className="inline-block ml-2 group-hover:translate-x-1 transition-transform">→</span>
            </Link>
            <a
              href="#features"
              className="px-8 py-4 rounded-2xl glass text-slate-300 font-medium text-lg hover:text-white hover:bg-white/10 transition-all duration-200"
            >
              Learn More
            </a>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 px-6">
        <div className="max-w-4xl mx-auto grid grid-cols-3 gap-6">
          {stats.map(({ label, value, icon: Icon }) => (
            <div key={label} className="glass text-center py-6 px-4 rounded-2xl">
              <Icon size={20} className="text-gold-400 mx-auto mb-3" />
              <div className="text-3xl font-bold text-gradient-gold mb-1">{value}</div>
              <div className="text-slate-400 text-sm">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">
            Everything you need to <span className="text-gradient-gold">succeed</span>
          </h2>
          <p className="text-slate-400 text-center mb-16 max-w-xl mx-auto">
            Built specifically for SJSU students, with every feature designed to maximize your academic performance.
          </p>

          <div className="grid md:grid-cols-2 gap-6">
            {features.map((f) => {
              const Icon = f.icon
              return (
                <div key={f.title} className={`glass glass-hover p-8 rounded-2xl bg-gradient-to-br ${f.color} border ${f.border}`}>
                  <div className={`w-12 h-12 rounded-xl glass flex items-center justify-center mb-5`}>
                    <Icon size={22} className={f.iconColor} />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-3">{f.title}</h3>
                  <p className="text-slate-400 leading-relaxed">{f.desc}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <div className="max-w-3xl mx-auto text-center glass-gold rounded-3xl p-12">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to boost your GPA?
          </h2>
          <p className="text-slate-400 mb-8">
            Join hundreds of SJSU Spartans already tracking their way to success.
          </p>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-gold text-navy-900 font-bold text-lg shadow-gold hover:opacity-90 transition-all"
          >
            <BookOpen size={20} />
            Start Studying Now
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-white/5 text-center text-slate-600 text-sm">
        © 2025 SJSU Study Timer · Made for Spartans, by Spartans
      </footer>
    </div>
  )
}
