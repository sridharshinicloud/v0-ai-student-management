'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@supabase/supabase-js'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Navbar } from '@/components/navbar'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

interface MoodEntry {
  id: string
  mood_button: string
  journal_text: string
  created_at: string
  sentiment_score: number
}

export default function MoodPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [moodEntries, setMoodEntries] = useState<MoodEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [userName, setUserName] = useState('')

  const MOOD_EMOJIS: Record<string, string> = {
    happy: '😊',
    neutral: '😐',
    stressed: '😰',
    sad: '😢',
    focused: '🎯',
  }

  useEffect(() => {
    checkAuth()
  }, [])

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
    await fetchMoodEntries(session.user.id)
  }

  const fetchMoodEntries = async (userId: string) => {
    try {
      const { data } = await supabase
        .from('mood_entries')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(30)

      if (data) {
        setMoodEntries(data)
      }
    } catch (error) {
      console.error('Error fetching mood entries:', error)
    } finally {
      setLoading(false)
    }
  }

  const getMoodColor = (mood: string) => {
    switch (mood) {
      case 'happy':
        return 'text-green-500'
      case 'neutral':
        return 'text-blue-500'
      case 'stressed':
        return 'text-red-500'
      case 'sad':
        return 'text-purple-500'
      case 'focused':
        return 'text-yellow-500'
      default:
        return 'text-slate-500'
    }
  }

  const chartData = moodEntries
    .reverse()
    .map((entry) => ({
      date: new Date(entry.created_at).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      }),
      sentiment: (entry.sentiment_score || 0) * 100,
    }))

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

  const avgSentiment =
    moodEntries.length > 0
      ? (moodEntries.reduce((sum, e) => sum + (e.sentiment_score || 0), 0) / moodEntries.length) * 100
      : 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-slate-900 dark:to-slate-800">
      <Navbar userName={userName} onLogout={handleLogout} />

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2">Mood Tracking</h1>
          <p className="text-slate-600 dark:text-slate-400">
            Monitor your emotional well-being over time
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="border-0 shadow-lg">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                Total Check-ins
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{moodEntries.length}</div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                Average Sentiment
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{avgSentiment.toFixed(0)}%</div>
              <p className="text-xs text-slate-500 mt-1">Positive to Negative</p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                This Week
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {moodEntries.filter((e) => {
                  const date = new Date(e.created_at)
                  const weekAgo = new Date()
                  weekAgo.setDate(weekAgo.getDate() - 7)
                  return date > weekAgo
                }).length}
              </div>
              <p className="text-xs text-slate-500 mt-1">Check-ins this week</p>
            </CardContent>
          </Card>
        </div>

        {/* Chart */}
        {chartData.length > 0 && (
          <Card className="border-0 shadow-lg mb-8">
            <CardHeader>
              <CardTitle>Sentiment Trend</CardTitle>
              <CardDescription>Your emotional well-being over time (positive to negative)</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis domain={[-100, 100]} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="sentiment"
                    stroke="#3b82f6"
                    dot={{ fill: '#3b82f6' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {/* Recent Entries */}
        <div>
          <h2 className="text-2xl font-bold mb-4 text-slate-900 dark:text-white">Recent Entries</h2>
          <div className="space-y-4">
            {moodEntries.length === 0 ? (
              <Card className="border-0 text-center py-12">
                <p className="text-slate-600 dark:text-slate-400">
                  No mood entries yet. Start tracking to see your insights!
                </p>
              </Card>
            ) : (
              moodEntries.map((entry) => (
                <Card key={entry.id} className="border-0 shadow-lg">
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4 flex-1">
                        <div className={`text-4xl ${getMoodColor(entry.mood_button)}`}>
                          {MOOD_EMOJIS[entry.mood_button] || '😐'}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="font-semibold capitalize">{entry.mood_button}</h3>
                            <span className="text-xs text-slate-500">
                              {new Date(entry.created_at).toLocaleString()}
                            </span>
                          </div>
                          {entry.journal_text && (
                            <p className="text-slate-600 dark:text-slate-400 text-sm">
                              {entry.journal_text}
                            </p>
                          )}
                          {entry.sentiment_score !== 0 && (
                            <div className="mt-3 text-xs text-slate-500">
                              Sentiment: {(entry.sentiment_score * 100).toFixed(0)}% positive
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
