'use client'

import { useState } from 'react'
import Link from 'next/link'

interface TimeBlock {
  time: string
  task: string
  duration: number
  focusMode: boolean
  breakActivity: string
}

export default function SchedulePage() {
  const [schedule, setSchedule] = useState<TimeBlock[] | null>(null)
  const [loading, setLoading] = useState(false)
  const [assignments, setAssignments] = useState([
    {
      title: 'Data Structures Project',
      priority: 'high',
      dueDate: '2026-03-28',
      estimatedHours: 6,
    },
    {
      title: 'History Essay',
      priority: 'medium',
      dueDate: '2026-03-25',
      estimatedHours: 4,
    },
  ])
  const [currentMood, setCurrentMood] = useState('neutral')
  const [availableHours, setAvailableHours] = useState(8)

  const generateSchedule = async () => {
    if (assignments.length === 0) {
      alert('Please add some assignments first')
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/generate-schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assignments,
          currentMood,
          availableHours,
        }),
      })

      const data = await response.json()

      // Parse the schedule
      const parsedSchedule = data.schedule.timeBlocks || [
        { time: '9:00 AM', task: 'Start with highest priority', duration: 60, focusMode: true, breakActivity: 'Stretch' },
        { time: '10:00 AM', task: 'Focus on ' + assignments[0].title, duration: 45, focusMode: true, breakActivity: 'Walk' },
        { time: '10:50 AM', task: 'Break time', duration: 15, focusMode: false, breakActivity: 'Hydrate' },
      ]

      setSchedule(parsedSchedule)
    } catch (error) {
      console.error('Error generating schedule:', error)
      alert('Failed to generate schedule')
    } finally {
      setLoading(false)
    }
  }

  const breakActivities = [
    { name: '🎵 Play Music', type: 'spotify' },
    { name: '🎮 Quick Game', type: 'game' },
    { name: '🚶 Walk Around', type: 'activity' },
    { name: '💧 Hydrate', type: 'wellness' },
    { name: '🧘 Meditate', type: 'wellness' },
    { name: '🎯 Stretch', type: 'wellness' },
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur border-b border-border">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/dashboard" className="text-2xl font-bold text-primary">
            Calm Guide
          </Link>
          <div className="flex items-center gap-4">
            <Link
              href="/dashboard"
              className="text-sm text-muted hover:text-foreground"
            >
              Dashboard
            </Link>
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            AI-Powered Schedule Generator
          </h1>
          <p className="text-muted">
            Get an optimized daily schedule based on your assignments and mood
          </p>
        </div>

        {/* Schedule Configuration */}
        <div className="bg-white rounded-xl border border-border p-6 mb-6 space-y-6">
          <div>
            <label className="block text-sm font-semibold text-foreground mb-3">
              Current Mood
            </label>
            <div className="grid grid-cols-5 gap-2">
              {[
                { value: 'excellent', emoji: '😄' },
                { value: 'good', emoji: '😊' },
                { value: 'neutral', emoji: '😐' },
                { value: 'stressed', emoji: '😰' },
                { value: 'overwhelmed', emoji: '😔' },
              ].map((mood) => (
                <button
                  key={mood.value}
                  onClick={() => setCurrentMood(mood.value)}
                  className={`py-3 rounded-lg border-2 transition-all text-center ${
                    currentMood === mood.value
                      ? 'border-primary bg-primary/10'
                      : 'border-border hover:border-primary'
                  }`}
                >
                  <div className="text-2xl mb-1">{mood.emoji}</div>
                  <p className="text-xs font-semibold capitalize">
                    {mood.value}
                  </p>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-foreground mb-2">
              Available Hours Today
            </label>
            <div className="flex items-center gap-4">
              <input
                type="range"
                min="2"
                max="16"
                value={availableHours}
                onChange={(e) => setAvailableHours(parseInt(e.target.value))}
                className="flex-1"
              />
              <span className="text-2xl font-bold text-primary w-16">
                {availableHours}h
              </span>
            </div>
          </div>

          <button
            onClick={generateSchedule}
            disabled={loading}
            className="w-full px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary-dark disabled:opacity-50 transition-colors font-semibold"
          >
            {loading ? 'Generating Schedule...' : 'Generate Optimized Schedule'}
          </button>
        </div>

        {/* Generated Schedule */}
        {schedule && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-foreground">Today's Schedule</h2>
            <div className="space-y-3">
              {schedule.map((block, index) => (
                <div
                  key={index}
                  className={`rounded-lg border p-4 ${
                    block.focusMode
                      ? 'bg-success/5 border-success/20'
                      : 'bg-accent/5 border-accent/20'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="text-sm font-semibold text-muted">
                        {block.time}
                      </p>
                      <h3 className="text-lg font-semibold text-foreground">
                        {block.task}
                      </h3>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl font-bold text-primary">
                        {block.duration}m
                      </span>
                      {block.focusMode && (
                        <p className="text-xs text-success font-semibold mt-1">
                          🎯 FOCUS MODE
                        </p>
                      )}
                    </div>
                  </div>

                  {block.breakActivity && (
                    <div className="mt-3 p-3 bg-white/50 rounded">
                      <p className="text-sm text-foreground">
                        <span className="font-semibold">Break Activity:</span>{' '}
                        {block.breakActivity}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Schedule Tips */}
            <div className="bg-gradient-to-r from-primary/10 to-accent/10 rounded-lg p-4 border border-primary/20 mt-6">
              <h3 className="font-semibold text-foreground mb-2">
                💡 Tips for Success
              </h3>
              <ul className="text-sm text-muted space-y-1">
                <li>✓ Start with the highest priority task</li>
                <li>✓ Take breaks every 45 minutes</li>
                <li>✓ Keep your mood in mind while working</li>
                <li>✓ Adjust the schedule if needed</li>
              </ul>
            </div>
          </div>
        )}

        {/* Available Break Activities */}
        <div className="mt-8">
          <h2 className="text-lg font-bold text-foreground mb-4">
            Available Break Activities
          </h2>
          <div className="grid md:grid-cols-2 gap-3">
            {breakActivities.map((activity) => (
              <div
                key={activity.name}
                className="bg-white rounded-lg border border-border p-4 hover:shadow-md transition-shadow cursor-pointer"
              >
                <p className="font-semibold text-foreground">{activity.name}</p>
                <p className="text-xs text-muted capitalize mt-1">
                  {activity.type}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Spotify Integration Placeholder */}
        <div className="mt-8 bg-gradient-to-r from-green-500/10 to-green-400/10 rounded-lg p-6 border border-green-200">
          <div className="flex items-start gap-4">
            <span className="text-3xl">🎵</span>
            <div>
              <h3 className="font-semibold text-foreground mb-2">
                Spotify Integration
              </h3>
              <p className="text-sm text-muted mb-4">
                Connect your Spotify account to play focus playlists during work
                sessions and chill music during breaks.
              </p>
              <button className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm font-semibold">
                Connect Spotify
              </button>
            </div>
          </div>
        </div>

        {/* Break Games */}
        <div className="mt-8">
          <h2 className="text-lg font-bold text-foreground mb-4">
            Mental Wellness Games
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            {[
              {
                name: 'Memory Match',
                description: 'Test your memory with a quick game',
                emoji: '🧠',
              },
              {
                name: 'Breathing Meditation',
                description: '2-minute guided breathing exercise',
                emoji: '🧘',
              },
              {
                name: 'Puzzle Rush',
                description: 'Solve quick puzzles to relax',
                emoji: '🧩',
              },
              {
                name: 'Color Swap',
                description: 'A calming, colorful game',
                emoji: '🎨',
              },
            ].map((game) => (
              <div
                key={game.name}
                className="bg-white rounded-lg border border-border p-4 hover:shadow-md transition-shadow cursor-pointer"
              >
                <div className="text-3xl mb-2">{game.emoji}</div>
                <h3 className="font-semibold text-foreground mb-1">
                  {game.name}
                </h3>
                <p className="text-sm text-muted">{game.description}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}
