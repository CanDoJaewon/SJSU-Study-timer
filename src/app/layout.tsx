import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = {
  title: 'SJSU Study Timer',
  description: 'Track your study sessions, visualize progress, compete with fellow Spartans, and get AI-powered study coaching.',
  keywords: ['SJSU', 'San Jose State', 'study timer', 'pomodoro', 'student productivity'],
  openGraph: {
    title: 'SJSU Study Timer',
    description: 'The ultimate study companion for SJSU Spartans',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="bg-navy-900 text-slate-100 antialiased">
        {children}
      </body>
    </html>
  )
}
