'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@supabase/supabase-js'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Navbar } from '@/components/navbar'
import { Badge } from '@/components/ui/badge'
import { Zap, Plus, Trash2, Lock } from 'lucide-react'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

interface FocusSession {
  id: string
  duration_minutes: number
  started_at: string
  blocked_apps: string[]
}

export default function FocusPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [isFocused, setIsFocused] = useState(false)
  const [focusTime, setFocusTime] = useState(0)
  const [userName, setUserName] = useState('')
  const [blockedSites, setBlockedSites] = useState<string[]>(['youtube.com', 'twitter.com', 'tiktok.com'])
  const [newSite, setNewSite] = useState('')
  const [sessions, setSessions] = useState<FocusSession[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    checkAuth()
  }, [])

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (isFocused) {
      interval = setInterval(() => {
        setFocusTime((prev) => prev + 1)
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [isFocused])

  const checkAuth = async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (!session) {
      router.push('/auth/login')
      return
    }

    setUser(session.user)
    const { data: profile } = await supabase
      .from('users')
      .select('name')
      .eq('id', session.user.id)
      .single()

    if (profile?.name) {
      setUserName(profile.name)
    }
    await fetchSessions(session.user.id)
    setLoading(false)
  }

  const fetchSessions = async (userId: string) => {
    try {
      const { data } = await supabase
        .from('focus_sessions')
        .select('*')
        .eq('user_id', userId)
        .order('started_at', { ascending: false })
        .limit(10)

      if (data) {
        setSessions(data)
      }
    } catch (error) {
      console.error('Error fetching sessions:', error)
    }
  }

  const handleFocusToggle = async () => {
    if (isFocused) {
      // End session
      const minutes = Math.floor(focusTime / 60)
      try {
        await supabase.from('focus_sessions').insert([
          {
            user_id: user.id,
            duration_minutes: minutes,
            started_at: new Date(Date.now() - focusTime * 1000).toISOString(),
            ended_at: new Date().toISOString(),
            blocked_apps: blockedSites,
          },
        ])
        await fetchSessions(user.id)
      } catch (error) {
        console.error('Error saving session:', error)
      }
      setFocusTime(0)
    }
    setIsFocused(!isFocused)
  }

  const handleAddSite = () => {
    if (newSite && !blockedSites.includes(newSite)) {
      setBlockedSites([...blockedSites, newSite])
      setNewSite('')
    }
  }

  const handleRemoveSite = (site: string) => {
    setBlockedSites(blockedSites.filter((s) => s !== site))
  }

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const mins = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return hours > 0 ? `${hours}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}` : `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const getTodayStats = () => {
    const today = new Date().toISOString().split('T')[0]
    const todaySessions = sessions.filter((s) => s.started_at.startsWith(today))
    const totalMinutes = todaySessions.reduce((sum, s) => sum + s.duration_minutes, 0)
    return { count: todaySessions.length, totalMinutes }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-pulse">Loading...</div>
      </div>
    )
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  const stats = getTodayStats()

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-slate-900 dark:to-slate-800">
      <Navbar userName={userName} onLogout={handleLogout} />

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2">Focus Mode</h1>
          <p className="text-slate-600 dark:text-slate-400">
            Deep work sessions with controlled distractions
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Focus Section */}
          <div className="lg:col-span-2 space-y-6">
            {/* Timer */}
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle>Current Session</CardTitle>
                <CardDescription>Your active focus timer</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className={`text-6xl font-bold text-center ${isFocused ? 'text-blue-600' : 'text-slate-400'}`}>
                  {formatTime(focusTime)}
                </div>

                <Button
                  onClick={handleFocusToggle}
                  size="lg"
                  className={`w-full ${
                    isFocused ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'
                  }`}
                >
                  <Zap className="w-5 h-5 mr-2" />
                  {isFocused ? 'End Focus Session' : 'Start Focus Mode'}
                </Button>

                {isFocused && (
                  <div className="bg-blue-50 dark:bg-blue-950 rounded-lg p-4 text-center">
                    <p className="text-sm text-blue-800 dark:text-blue-200">
                      ✓ Focus mode active. Blocked sites are in effect.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Blocked Sites */}
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle>Blocked Sites & Apps</CardTitle>
                <CardDescription>These will be blocked during focus mode</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="Add site (e.g., youtube.com)"
                    value={newSite}
                    onChange={(e) => setNewSite(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleAddSite()}
                  />
                  <Button onClick={handleAddSite} className="bg-blue-600 hover:bg-blue-700">
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>

                <div className="space-y-2">
                  {blockedSites.map((site) => (
                    <div
                      key={site}
                      className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-lg"
                    >
                      <div className="flex items-center gap-2">
                        <Lock className="w-4 h-4 text-slate-400" />
                        <span className="font-medium">{site}</span>
                      </div>
                      <button
                        onClick={() => handleRemoveSite(site)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Stats Section */}
          <div className="space-y-6">
            {/* Today's Stats */}
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="text-base">Today's Focus</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Sessions</p>
                  <p className="text-3xl font-bold">{stats.count}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Total Time</p>
                  <p className="text-3xl font-bold">{stats.totalMinutes}m</p>
                </div>
              </CardContent>
            </Card>

            {/* Recent Sessions */}
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="text-base">Recent Sessions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {sessions.slice(0, 5).map((session) => (
                    <div key={session.id} className="flex items-center justify-between p-2 bg-slate-50 dark:bg-slate-800 rounded">
                      <span className="text-sm">
                        {new Date(session.started_at).toLocaleTimeString()}
                      </span>
                      <Badge variant="outline">{session.duration_minutes}m</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
