'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

interface Assignment {
  id: string
  title: string
  dueDate: string
  priority: 'high' | 'medium' | 'low'
  completed: boolean
}

interface MoodEntry {
  id: string
  mood: string
  timestamp: string
  stressLevel: string
}

export default function Dashboard() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [moodEntries, setMoodEntries] = useState<MoodEntry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const storedUser = localStorage.getItem('user')
    if (!storedUser) {
      router.push('/auth')
      return
    }
    setUser(JSON.parse(storedUser))
    setLoading(false)
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem('user')
    localStorage.removeItem('session')
    router.push('/auth')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin mx-auto" />
          <p className="text-muted">Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur border-b border-border">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-primary">Calm Guide</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted">{user?.email}</span>
            <button
              onClick={handleLogout}
              className="px-4 py-2 text-sm bg-destructive/10 text-destructive hover:bg-destructive/20 rounded-lg transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        {/* Welcome Section */}
        <section className="mb-8">
          <h2 className="text-3xl font-bold text-foreground mb-2">
            Welcome back, {user?.email?.split('@')[0]}!
          </h2>
          <p className="text-muted">
            Let's manage your time, assignments, and wellbeing today
          </p>
        </section>

        {/* Quick Actions Grid */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <Link
            href="/assignments"
            className="bg-white rounded-xl p-6 shadow hover:shadow-lg transition-shadow border border-border hover:border-primary"
          >
            <div className="text-2xl mb-2">📋</div>
            <h3 className="font-semibold text-foreground mb-1">Assignments</h3>
            <p className="text-sm text-muted">Manage & prioritize tasks</p>
          </Link>

          <Link
            href="/mood"
            className="bg-white rounded-xl p-6 shadow hover:shadow-lg transition-shadow border border-border hover:border-accent"
          >
            <div className="text-2xl mb-2">😊</div>
            <h3 className="font-semibold text-foreground mb-1">Mood Check-in</h3>
            <p className="text-sm text-muted">Track your mental health</p>
          </Link>

          <Link
            href="/focus"
            className="bg-white rounded-xl p-6 shadow hover:shadow-lg transition-shadow border border-border hover:border-success"
          >
            <div className="text-2xl mb-2">🎯</div>
            <h3 className="font-semibold text-foreground mb-1">Focus Mode</h3>
            <p className="text-sm text-muted">Deep work sessions</p>
          </Link>

          <Link
            href="/schedule"
            className="bg-white rounded-xl p-6 shadow hover:shadow-lg transition-shadow border border-border hover:border-warning"
          >
            <div className="text-2xl mb-2">📅</div>
            <h3 className="font-semibold text-foreground mb-1">My Schedule</h3>
            <p className="text-sm text-muted">AI-optimized timeline</p>
          </Link>
        </div>

        {/* Stats Overview */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {/* Mood Status */}
          <div className="bg-white rounded-xl p-6 border border-border shadow">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-foreground">Today's Mood</h3>
              <span className="text-2xl">📊</span>
            </div>
            <div className="space-y-2">
              <div className="text-sm text-muted">Last check-in: Just now</div>
              <div className="flex gap-2">
                {['😊', '😐', '😔'].map((emoji) => (
                  <button
                    key={emoji}
                    className="flex-1 py-2 rounded-lg border border-border hover:bg-accent/5 transition-colors text-lg"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Tasks Overview */}
          <div className="bg-white rounded-xl p-6 border border-border shadow">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-foreground">Task Status</h3>
              <span className="text-2xl">✅</span>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted">Pending</span>
                <span className="font-bold text-primary">0</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted">Completed</span>
                <span className="font-bold text-success">0</span>
              </div>
            </div>
          </div>

          {/* Focus Time */}
          <div className="bg-white rounded-xl p-6 border border-border shadow">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-foreground">Focus Today</h3>
              <span className="text-2xl">⏱️</span>
            </div>
            <div className="space-y-3">
              <div className="text-3xl font-bold text-primary">0h</div>
              <button className="w-full py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors text-sm font-semibold">
                Start Focus Session
              </button>
            </div>
          </div>
        </div>

        {/* Daily Insight */}
        <div className="bg-gradient-to-r from-accent/10 to-primary/10 rounded-xl p-6 border border-accent/20">
          <h3 className="font-semibold text-foreground mb-2">AI Insight</h3>
          <p className="text-sm text-muted mb-4">
            Based on your activity and mood patterns, we recommend starting with
            high-priority tasks when your energy is highest. Remember to take
            breaks every 45 minutes!
          </p>
          <Link
            href="/schedule"
            className="inline-block px-4 py-2 bg-primary text-white rounded-lg text-sm font-semibold hover:bg-primary-dark transition-colors"
          >
            Generate Optimized Schedule
          </Link>
        </div>
      </main>
    </div>
  )
}
