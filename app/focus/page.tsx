'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface FocusSession {
  id: string
  duration: number
  startTime: string
  endTime: string
  focusedOn: string
  appsBlocked: string[]
  websitesBlocked: string[]
}

export default function FocusPage() {
  const [sessions, setSessions] = useState<FocusSession[]>([])
  const [isFocusing, setIsFocusing] = useState(false)
  const [timeLeft, setTimeLeft] = useState(0)
  const [totalTime, setTotalTime] = useState(0)
  const [focusedOn, setFocusedOn] = useState('')
  const [selectedDuration, setSelectedDuration] = useState(25)
  const [blockedApps, setBlockedApps] = useState<string[]>([])
  const [blockedWebsites, setBlockedWebsites] = useState<string[]>([])
  const [appInput, setAppInput] = useState('')
  const [websiteInput, setWebsiteInput] = useState('')
  const [showForm, setShowForm] = useState(false)

  // Timer effect
  useEffect(() => {
    if (!isFocusing) return

    const interval = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          // Focus session complete
          setIsFocusing(false)
          playNotification()
          return 0
        }
        return t - 1
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [isFocusing])

  const playNotification = () => {
    // Create a simple beep sound
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
    const oscillator = audioContext.createOscillator()
    const gainNode = audioContext.createGain()
    oscillator.connect(gainNode)
    gainNode.connect(audioContext.destination)
    oscillator.frequency.value = 800
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5)
    oscillator.start(audioContext.currentTime)
    oscillator.stop(audioContext.currentTime + 0.5)
  }

  const startFocusSession = () => {
    if (!focusedOn) {
      alert('Please tell us what you want to focus on')
      return
    }

    setTotalTime(selectedDuration * 60)
    setTimeLeft(selectedDuration * 60)
    setIsFocusing(true)
    setShowForm(false)
  }

  const stopFocusSession = () => {
    const session: FocusSession = {
      id: Date.now().toString(),
      duration: totalTime - timeLeft,
      startTime: new Date(Date.now() - (totalTime * 1000)).toISOString(),
      endTime: new Date().toISOString(),
      focusedOn,
      appsBlocked: blockedApps,
      websitesBlocked: blockedWebsites,
    }

    setSessions([session, ...sessions])
    setIsFocusing(false)
    setFocusedOn('')
    setBlockedApps([])
    setBlockedWebsites([])
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const addBlockedApp = () => {
    if (appInput.trim()) {
      setBlockedApps([...blockedApps, appInput.trim()])
      setAppInput('')
    }
  }

  const addBlockedWebsite = () => {
    if (websiteInput.trim()) {
      setBlockedWebsites([...blockedWebsites, websiteInput.trim()])
      setWebsiteInput('')
    }
  }

  const totalFocusTime = sessions.reduce((sum, s) => sum + s.duration, 0)
  const focusToday = sessions
    .filter((s) =>
      new Date(s.startTime).toDateString() === new Date().toDateString()
    )
    .reduce((sum, s) => sum + s.duration, 0)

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
            Focus Mode
          </h1>
          <p className="text-muted">
            Deep work sessions with distraction blocking and smart breaks
          </p>
        </div>

        {/* Active Focus Session */}
        {isFocusing && (
          <div className="bg-gradient-to-b from-success/10 to-success/5 rounded-2xl border border-success/20 p-8 mb-8 text-center">
            <p className="text-muted mb-2 uppercase text-xs font-semibold">
              Focus Session Active
            </p>
            <h2 className="text-2xl font-semibold text-foreground mb-4">
              {focusedOn}
            </h2>
            <div className="text-6xl font-bold text-success mb-4 font-mono">
              {formatTime(timeLeft)}
            </div>

            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="flex-1 bg-white/50 rounded-lg p-4">
                <p className="text-xs text-muted mb-1">Websites Blocked</p>
                <p className="font-semibold text-foreground">
                  {blockedWebsites.length}
                </p>
              </div>
              <div className="flex-1 bg-white/50 rounded-lg p-4">
                <p className="text-xs text-muted mb-1">Apps Blocked</p>
                <p className="font-semibold text-foreground">
                  {blockedApps.length}
                </p>
              </div>
            </div>

            <button
              onClick={stopFocusSession}
              className="px-8 py-3 bg-destructive text-white rounded-lg hover:bg-red-700 transition-colors font-semibold"
            >
              Stop Focus Session
            </button>

            <div className="mt-6 p-4 bg-white/50 rounded-lg">
              <p className="text-sm text-foreground">
                💪 You're doing great! Keep the focus and don't get distracted.
              </p>
            </div>
          </div>
        )}

        {/* Start Focus Button */}
        {!isFocusing && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="mb-6 px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors font-semibold"
          >
            + Start Focus Session
          </button>
        )}

        {/* Focus Form */}
        {!isFocusing && showForm && (
          <div className="bg-white rounded-xl border border-border p-6 mb-6 space-y-6">
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">
                What will you focus on?
              </label>
              <input
                type="text"
                value={focusedOn}
                onChange={(e) => setFocusedOn(e.target.value)}
                placeholder="e.g., CS 201 Project, History Essay..."
                className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground mb-3">
                Session Duration
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[15, 25, 45, 90].map((duration) => (
                  <button
                    key={duration}
                    onClick={() => setSelectedDuration(duration)}
                    className={`py-2 rounded-lg border-2 transition-all ${
                      selectedDuration === duration
                        ? 'border-primary bg-primary/10 text-primary font-semibold'
                        : 'border-border hover:border-primary'
                    }`}
                  >
                    {duration}m
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">
                Websites to Block
              </label>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={websiteInput}
                  onChange={(e) => setWebsiteInput(e.target.value)}
                  placeholder="e.g., youtube.com, twitter.com"
                  className="flex-1 px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      addBlockedWebsite()
                    }
                  }}
                />
                <button
                  onClick={addBlockedWebsite}
                  className="px-4 py-2 bg-muted hover:bg-muted-darker rounded-lg transition-colors"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {blockedWebsites.map((site) => (
                  <span
                    key={site}
                    className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm flex items-center gap-2"
                  >
                    {site}
                    <button
                      onClick={() =>
                        setBlockedWebsites(blockedWebsites.filter((s) => s !== site))
                      }
                      className="text-primary hover:text-primary-dark"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">
                Apps to Block
              </label>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={appInput}
                  onChange={(e) => setAppInput(e.target.value)}
                  placeholder="e.g., Discord, Slack..."
                  className="flex-1 px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      addBlockedApp()
                    }
                  }}
                />
                <button
                  onClick={addBlockedApp}
                  className="px-4 py-2 bg-muted hover:bg-muted-darker rounded-lg transition-colors"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {blockedApps.map((app) => (
                  <span
                    key={app}
                    className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm flex items-center gap-2"
                  >
                    {app}
                    <button
                      onClick={() =>
                        setBlockedApps(blockedApps.filter((a) => a !== app))
                      }
                      className="text-primary hover:text-primary-dark"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={startFocusSession}
                className="flex-1 px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors font-semibold"
              >
                Start Focus Session
              </button>
              <button
                onClick={() => {
                  setShowForm(false)
                  setFocusedOn('')
                  setBlockedApps([])
                  setBlockedWebsites([])
                }}
                className="flex-1 px-6 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-lg p-4 border border-border">
            <p className="text-xs text-muted mb-1">Total Focus Time</p>
            <p className="text-2xl font-bold text-primary">
              {Math.floor(totalFocusTime / 60)}h {totalFocusTime % 60}m
            </p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-border">
            <p className="text-xs text-muted mb-1">Today's Focus</p>
            <p className="text-2xl font-bold text-accent">
              {Math.floor(focusToday / 60)}h {focusToday % 60}m
            </p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-border">
            <p className="text-xs text-muted mb-1">Sessions</p>
            <p className="text-2xl font-bold text-success">{sessions.length}</p>
          </div>
        </div>

        {/* Sessions History */}
        {sessions.length > 0 && (
          <div>
            <h2 className="text-xl font-bold text-foreground mb-4">
              Focus Sessions
            </h2>
            <div className="space-y-3">
              {sessions.map((session) => (
                <div
                  key={session.id}
                  className="bg-white rounded-lg border border-border p-4 flex items-start justify-between"
                >
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground">
                      {session.focusedOn}
                    </h3>
                    <p className="text-sm text-muted">
                      {new Date(session.startTime).toLocaleString()}
                    </p>
                    {(session.appsBlocked.length > 0 ||
                      session.websitesBlocked.length > 0) && (
                      <div className="flex gap-4 mt-2 text-xs text-muted">
                        {session.websitesBlocked.length > 0 && (
                          <span>🚫 {session.websitesBlocked.length} websites</span>
                        )}
                        {session.appsBlocked.length > 0 && (
                          <span>🚫 {session.appsBlocked.length} apps</span>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-success">
                      {Math.floor(session.duration / 60)}m
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
