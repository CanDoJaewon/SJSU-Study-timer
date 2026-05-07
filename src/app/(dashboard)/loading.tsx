import { Loader2 } from 'lucide-react'

export default function DashboardLoading() {
  return (
    <div className="bg-animated min-h-screen p-6 lg:p-10 flex flex-col">
      <div className="max-w-5xl mx-auto w-full animate-fade-in">
        {/* Header Skeleton */}
        <div className="mb-8">
          <div className="h-8 w-48 bg-white/5 rounded-xl animate-pulse mb-2" />
          <div className="h-4 w-72 bg-white/5 rounded-lg animate-pulse" />
        </div>

        {/* Content Skeleton grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[0, 1, 2, 3].map(i => (
            <div key={i} className="h-28 bg-white/5 rounded-2xl animate-pulse" />
          ))}
        </div>

        {/* Large area Skeleton */}
        <div className="h-64 bg-white/5 rounded-3xl animate-pulse flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-gold-500/50 animate-spin" />
        </div>
      </div>
    </div>
  )
}
