'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import { Sidebar } from '@/components/sidebar'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { Heart, Loader } from 'lucide-react'

interface MoodEntry {
  id: string
  mood: string
  notes: string
  sentiment_score: number
  created_at: string
  user_id: string
}

const MOOD_OPTIONS = ['happy', 'neutral', 'stressed', 'anxious', 'sad', 'focused', 'tired']

export default function MoodPage() {
  const [user, setUser] = useState<any>(null)
  const [entries, setEntries] = useState<MoodEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [analyzing, setAnalyzing] = useState(false)
  const [selectedMood, setSelectedMood] = useState<string | null>(null)
  const [notes, setNotes] = useState('')
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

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
    await fetchMoodEntries(session.user.id)
  }

  const fetchMoodEntries = async (userId: string) => {
    const { data, error } = await supabase
      .from('mood_entries')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (!error && data) {
      setEntries(data)
    }
    setLoading(false)
  }

  const analyzeMood = async () => {
    if (!selectedMood || !notes.trim()) {
      setError('Please select a mood and add notes')
      return
    }

    setAnalyzing(true)
    setError(null)

    try {
      const response = await fetch('/api/analyze-mood', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mood: selectedMood,
          notes: notes,
          userId: user.id,
        }),
      })

      if (!response.ok) throw new Error('Failed to analyze mood')

      const result = await response.json()

      // Insert mood entry with sentiment score
      const { error: insertError } = await supabase.from('mood_entries').insert([
        {
          user_id: user.id,
          mood: selectedMood,
          notes: notes,
          sentiment_score: result.sentimentScore,
        },
      ])

      if (insertError) throw insertError

      setSelectedMood(null)
      setNotes('')
      await fetchMoodEntries(user.id)
    } catch (err: any) {
      setError(err.message || 'Failed to analyze mood')
    } finally {
      setAnalyzing(false)
    }
  }

  const getMoodEmoji = (mood: string) => {
    const emojis: { [key: string]: string } = {
      happy: '😊',
      neutral: '😐',
      stressed: '😰',
      anxious: '😟',
      sad: '😔',
      focused: '🎯',
      tired: '😴',
    }
    return emojis[mood] || '😊'
  }

  const getChartData = () => {
    return entries
      .slice()
      .reverse()
      .slice(0, 7)
      .map((entry) => ({
        date: new Date(entry.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        sentiment: entry.sentiment_score,
        mood: entry.mood,
      }))
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-pulse">Loading...</div>
      </div>
    )
  }

  const currentMood = entries[0]
  const chartData = getChartData()

  return (
    <div className="flex">
      <Sidebar />

      <main className="flex-1 lg:ml-0 pt-16 lg:pt-0">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Mood Tracking</h1>
            <p className="text-slate-600 dark:text-slate-400">
              Log your mood and get AI-powered insights
            </p>
          </div>

          {/* Quick Mood Input */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>How are you feeling?</CardTitle>
              <CardDescription>
                Select a mood and add optional notes for AI analysis
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Mood Selection */}
                <div>
                  <label className="text-sm font-medium mb-3 block">Select Your Mood</label>
                  <div className="grid grid-cols-3 md:grid-cols-7 gap-3">
                    {MOOD_OPTIONS.map((mood) => (
                      <button
                        key={mood}
                        onClick={() => setSelectedMood(mood)}
                        className={`p-3 rounded-lg text-center transition-all ${
                          selectedMood === mood
                            ? 'bg-blue-600 text-white ring-2 ring-blue-400'
                            : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200'
                        }`}
                      >
                        <div className="text-2xl mb-1">{getMoodEmoji(mood)}</div>
                        <div className="text-xs font-medium capitalize">{mood}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Notes (Optional)</label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="What's on your mind? How are you feeling? What triggered this mood?"
                    className="w-full px-4 py-3 border rounded-lg dark:bg-slate-900 dark:border-slate-700"
                    rows={4}
                  />
                </div>

                {error && (
                  <div className="p-3 bg-red-50 dark:bg-red-900 border border-red-200 dark:border-red-700 rounded text-red-800 dark:text-red-200 text-sm">
                    {error}
                  </div>
                )}

                <Button
                  onClick={analyzeMood}
                  disabled={analyzing || !selectedMood}
                  className="w-full bg-blue-600 hover:bg-blue-700 flex items-center justify-center gap-2"
                >
                  {analyzing ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" />
                      Analyzing with AI...
                    </>
                  ) : (
                    <>
                      <Heart className="w-4 h-4" />
                      Log Mood with Analysis
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Mood Trend Chart */}
          {chartData.length > 0 && (
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Mood Sentiment Trend</CardTitle>
                <CardDescription>
                  Last 7 days of sentiment analysis (higher = more positive)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis domain={[-1, 1]} />
                    <Tooltip
                      formatter={(value: number) => {
                        if (value > 0.5) return 'Very Positive'
                        if (value > 0) return 'Positive'
                        if (value < -0.5) return 'Very Negative'
                        return 'Neutral'
                      }}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="sentiment"
                      stroke="#3b82f6"
                      name="Sentiment Score"
                      connectNulls
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}

          {/* Current Status */}
          {currentMood && (
            <Card className="mb-8 border-2 border-blue-200 dark:border-blue-900">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <span className="text-3xl">{getMoodEmoji(currentMood.mood)}</span>
                  Current Mood: {currentMood.mood.charAt(0).toUpperCase() + currentMood.mood.slice(1)}
                </CardTitle>
                <CardDescription>
                  {new Date(currentMood.created_at).toLocaleString()}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-slate-600 dark:text-slate-400">
                      Notes
                    </label>
                    <p className="mt-1">{currentMood.notes}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-600 dark:text-slate-400">
                      AI Sentiment Score
                    </label>
                    <div className="mt-2 bg-slate-100 dark:bg-slate-800 rounded p-3">
                      <div className="w-full bg-slate-300 dark:bg-slate-700 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full transition-all ${
                            currentMood.sentiment_score > 0.3
                              ? 'bg-green-500'
                              : currentMood.sentiment_score > -0.3
                                ? 'bg-yellow-500'
                                : 'bg-red-500'
                          }`}
                          style={{ width: `${((currentMood.sentiment_score + 1) / 2) * 100}%` }}
                        />
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-2">
                        {currentMood.sentiment_score > 0
                          ? 'Positive sentiment detected'
                          : 'Challenging mood detected - consider taking a break'}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* History */}
          {entries.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Mood History</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {entries.map((entry) => (
                    <div
                      key={entry.id}
                      className="p-4 border rounded-lg dark:border-slate-700"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{getMoodEmoji(entry.mood)}</span>
                          <div>
                            <h4 className="font-semibold capitalize">{entry.mood}</h4>
                            <p className="text-sm text-slate-600 dark:text-slate-400">
                              {new Date(entry.created_at).toLocaleString()}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-medium">
                            {entry.sentiment_score > 0 ? '+' : ''}{entry.sentiment_score.toFixed(2)}
                          </div>
                        </div>
                      </div>
                      {entry.notes && (
                        <p className="text-sm text-slate-600 dark:text-slate-400 ml-11">
                          {entry.notes}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  )
}
