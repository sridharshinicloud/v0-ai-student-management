'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@supabase/supabase-js'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Brain, BookOpen, Zap, Music } from 'lucide-react'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function Home() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(true)
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (session) {
      setUser(session.user)
      router.push('/dashboard')
    } else {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-pulse text-2xl font-bold">Loading...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-slate-900 dark:to-slate-800">
      {/* Navigation */}
      <nav className="border-b border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Brain className="w-8 h-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Calm Guide</h1>
          </div>
          <div className="flex gap-4">
            <Button 
              variant="outline" 
              onClick={() => router.push('/auth/login')}
            >
              Sign In
            </Button>
            <Button 
              onClick={() => router.push('/auth/signup')}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Get Started
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="max-w-3xl mx-auto text-center mb-12">
          <h2 className="text-5xl font-bold mb-4 text-slate-900 dark:text-white">
            Master Your Time, Mood & Assignments
          </h2>
          <p className="text-xl text-slate-600 dark:text-slate-300 mb-8">
            An AI-powered platform built for college students to manage assignments, track mood, 
            maintain focus, and prioritize mental health—all in one place.
          </p>
          <Button 
            size="lg"
            onClick={() => router.push('/auth/signup')}
            className="bg-blue-600 hover:bg-blue-700 text-lg px-8 py-6"
          >
            Start Your Free Journey
          </Button>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-16">
          <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 rounded-lg bg-blue-100 dark:bg-blue-900 flex items-center justify-center mb-4">
                <BookOpen className="w-6 h-6 text-blue-600" />
              </div>
              <CardTitle>Smart Assignment Management</CardTitle>
              <CardDescription>
                Create, track, and prioritize assignments with AI-powered suggestions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <li>✓ Due date reminders</li>
                <li>✓ AI-powered prioritization</li>
                <li>✓ Progress tracking</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 rounded-lg bg-green-100 dark:bg-green-900 flex items-center justify-center mb-4">
                <Brain className="w-6 h-6 text-green-600" />
              </div>
              <CardTitle>Mood & Mental Health Tracking</CardTitle>
              <CardDescription>
                Monitor your emotional well-being with AI sentiment analysis
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <li>✓ Daily mood check-ins</li>
                <li>✓ Sentiment analysis</li>
                <li>✓ Trend visualization</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 rounded-lg bg-purple-100 dark:bg-purple-900 flex items-center justify-center mb-4">
                <Zap className="w-6 h-6 text-purple-600" />
              </div>
              <CardTitle>Focus Mode & Activity Tracking</CardTitle>
              <CardDescription>
                Stay focused with intelligent distraction blocking and scheduling
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <li>✓ Website/app blocking</li>
                <li>✓ Focus timer with breaks</li>
                <li>✓ Productivity analytics</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 rounded-lg bg-orange-100 dark:bg-orange-900 flex items-center justify-center mb-4">
                <Music className="w-6 h-6 text-orange-600" />
              </div>
              <CardTitle>Smart Break Activities</CardTitle>
              <CardDescription>
                Recharge with games, music playlists, and relaxation techniques
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <li>✓ Built-in games & exercises</li>
                <li>✓ Spotify playlist integration</li>
                <li>✓ Mood-based recommendations</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 mt-20">
        <div className="container mx-auto px-4 py-8 text-center text-slate-600 dark:text-slate-400">
          <p>Built with care for college students. Made with ❤️ for better mental health.</p>
        </div>
      </footer>
    </div>
  )
}
