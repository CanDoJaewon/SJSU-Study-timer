'use client'
import { useEffect } from 'react'
import { AlertCircle, RefreshCw } from 'lucide-react'

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Dashboard Error Caught:', error)
  }, [error])

  return (
    <div className="bg-animated min-h-screen flex items-center justify-center p-6">
      <div className="max-w-md w-full glass rounded-3xl p-8 text-center animate-slide-up border border-red-500/10">
        <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-6">
          <AlertCircle size={32} className="text-red-400" />
        </div>
        
        <h2 className="text-xl font-bold text-white mb-2">Something went wrong!</h2>
        <p className="text-sm text-slate-400 mb-8">
          {error.message || "An unexpected error occurred while loading this page. Please try again."}
        </p>

        <div className="flex gap-3 justify-center">
          <button
            onClick={() => window.location.href = '/timer'}
            className="px-5 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-all"
          >
            Go to Timer
          </button>
          <button
            onClick={() => reset()}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold bg-gradient-to-r from-gold-500 to-gold-600 text-navy-900 shadow-gold-sm hover:shadow-gold-md hover:-translate-y-0.5 transition-all"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      </div>
    </div>
  )
}
