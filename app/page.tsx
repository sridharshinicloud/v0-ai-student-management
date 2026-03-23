'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import Link from 'next/link'

export default function Home() {
  const router = useRouter()

  useEffect(() => {
    const user = localStorage.getItem('user')
    if (user) {
      router.push('/dashboard')
    }
  }, [router])

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/10">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur border-b border-border">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-primary">Calm Guide</h1>
          <Link
            href="/auth"
            className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
          >
            Sign In
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="max-w-6xl mx-auto px-6 py-16 md:py-24">
        <div className="grid md:grid-cols-2 gap-12 items-center mb-16">
          <div className="space-y-6">
            <h1 className="text-5xl md:text-6xl font-bold text-foreground leading-tight">
              Your AI-Powered Student Wellness Companion
            </h1>
            <p className="text-lg text-muted">
              Calm Guide helps college students manage time, assignments, and
              mental health in one intelligent platform. Powered by AI to
              understand your unique needs.
            </p>
            <div className="flex gap-4">
              <Link
                href="/auth"
                className="px-8 py-3 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors font-semibold"
              >
                Get Started Free
              </Link>
              <button className="px-8 py-3 border border-primary text-primary rounded-lg hover:bg-primary/5 transition-colors font-semibold">
                Learn More
              </button>
            </div>
          </div>

          <div className="bg-gradient-to-br from-primary/10 to-accent/10 rounded-2xl p-8 border border-primary/20">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white rounded-xl p-6 shadow text-center">
                <div className="text-4xl mb-2">📋</div>
                <p className="font-semibold text-foreground">Smart Tasks</p>
              </div>
              <div className="bg-white rounded-xl p-6 shadow text-center">
                <div className="text-4xl mb-2">😊</div>
                <p className="font-semibold text-foreground">Mood Check</p>
              </div>
              <div className="bg-white rounded-xl p-6 shadow text-center">
                <div className="text-4xl mb-2">🎯</div>
                <p className="font-semibold text-foreground">Focus Mode</p>
              </div>
              <div className="bg-white rounded-xl p-6 shadow text-center">
                <div className="text-4xl mb-2">📅</div>
                <p className="font-semibold text-foreground">AI Schedule</p>
              </div>
            </div>
          </div>
        </div>

        {/* Features Section */}
        <section className="py-12">
          <h2 className="text-3xl font-bold text-foreground mb-8 text-center">
            Powerful Features for Student Success
          </h2>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="bg-white rounded-xl border border-border p-6 shadow hover:shadow-lg transition-shadow">
              <div className="text-4xl mb-4">📋</div>
              <h3 className="text-xl font-bold text-foreground mb-3">
                Assignment Manager
              </h3>
              <p className="text-muted mb-4">
                Track assignments, set priorities, and get AI-powered due date
                reminders. Never miss a deadline again.
              </p>
              <ul className="text-sm text-muted space-y-2">
                <li>✓ Priority-based sorting</li>
                <li>✓ Smart reminders</li>
                <li>✓ Time estimation</li>
              </ul>
            </div>

            {/* Feature 2 */}
            <div className="bg-white rounded-xl border border-border p-6 shadow hover:shadow-lg transition-shadow">
              <div className="text-4xl mb-4">😊</div>
              <h3 className="text-xl font-bold text-foreground mb-3">
                Mental Health Tracking
              </h3>
              <p className="text-muted mb-4">
                Check your mood regularly with quick selections or detailed
                journaling. AI analyzes patterns and suggests breaks.
              </p>
              <ul className="text-sm text-muted space-y-2">
                <li>✓ Mood journaling</li>
                <li>✓ Stress analysis</li>
                <li>✓ Smart break times</li>
              </ul>
            </div>

            {/* Feature 3 */}
            <div className="bg-white rounded-xl border border-border p-6 shadow hover:shadow-lg transition-shadow">
              <div className="text-4xl mb-4">🎯</div>
              <h3 className="text-xl font-bold text-foreground mb-3">
                Focus Mode
              </h3>
              <p className="text-muted mb-4">
                Block distracting apps and websites. Maintain deep focus with
                strategic break reminders.
              </p>
              <ul className="text-sm text-muted space-y-2">
                <li>✓ App blocking</li>
                <li>✓ Website filtering</li>
                <li>✓ Focus timers</li>
              </ul>
            </div>

            {/* Feature 4 */}
            <div className="bg-white rounded-xl border border-border p-6 shadow hover:shadow-lg transition-shadow">
              <div className="text-4xl mb-4">📅</div>
              <h3 className="text-xl font-bold text-foreground mb-3">
                AI Schedule Generator
              </h3>
              <p className="text-muted mb-4">
                Get personalized daily schedules optimized for your mood and
                workload. Includes break activities.
              </p>
              <ul className="text-sm text-muted space-y-2">
                <li>✓ AI optimization</li>
                <li>✓ Mood-aware planning</li>
                <li>✓ Break activities</li>
              </ul>
            </div>

            {/* Feature 5 */}
            <div className="bg-white rounded-xl border border-border p-6 shadow hover:shadow-lg transition-shadow">
              <div className="text-4xl mb-4">🎵</div>
              <h3 className="text-xl font-bold text-foreground mb-3">
                Spotify Integration
              </h3>
              <p className="text-muted mb-4">
                Play focus-enhancing playlists during work and relaxing music
                during breaks.
              </p>
              <ul className="text-sm text-muted space-y-2">
                <li>✓ Custom playlists</li>
                <li>✓ Focus music</li>
                <li>✓ Chill beats</li>
              </ul>
            </div>

            {/* Feature 6 */}
            <div className="bg-white rounded-xl border border-border p-6 shadow hover:shadow-lg transition-shadow">
              <div className="text-4xl mb-4">🎮</div>
              <h3 className="text-xl font-bold text-foreground mb-3">
                Break Games
              </h3>
              <p className="text-muted mb-4">
                Play relaxing games during breaks to recharge and reduce stress.
                Mental wellness at your fingertips.
              </p>
              <ul className="text-sm text-muted space-y-2">
                <li>✓ Quick games</li>
                <li>✓ Meditation</li>
                <li>✓ Breathing exercises</li>
              </ul>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-12 text-center">
          <div className="bg-gradient-to-r from-primary to-accent rounded-2xl p-12 text-white">
            <h2 className="text-3xl font-bold mb-4">
              Ready to Transform Your Student Life?
            </h2>
            <p className="text-lg mb-8 text-white/90">
              Join thousands of students managing their time, assignments, and
              mental health better.
            </p>
            <Link
              href="/auth"
              className="inline-block px-8 py-3 bg-white text-primary rounded-lg hover:bg-gray-100 transition-colors font-semibold"
            >
              Start Free Today
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-border mt-16">
        <div className="max-w-6xl mx-auto px-6 py-8 text-center text-muted text-sm">
          <p>
            Calm Guide - Helping students achieve academic and personal success
          </p>
          <p className="mt-2">Built with AI, designed with care 💙</p>
        </div>
      </footer>
    </div>
  )
}
