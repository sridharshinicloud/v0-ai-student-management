'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Smile, Frown, AlertCircle, Meh, Zap } from 'lucide-react'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

const MOODS = [
  { id: 'happy', label: 'Great', icon: '😊', color: 'bg-green-100 dark:bg-green-900' },
  { id: 'neutral', label: 'Okay', icon: '😐', color: 'bg-blue-100 dark:bg-blue-900' },
  { id: 'stressed', label: 'Stressed', icon: '😰', color: 'bg-red-100 dark:bg-red-900' },
  { id: 'sad', label: 'Down', icon: '😢', color: 'bg-purple-100 dark:bg-purple-900' },
  { id: 'focused', label: 'Focused', icon: '🎯', color: 'bg-yellow-100 dark:bg-yellow-900' },
]

interface MoodWidgetProps {
  userId: string
}

export function MoodWidget({ userId }: MoodWidgetProps) {
  const [selectedMood, setSelectedMood] = useState<string | null>(null)
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [todayMood, setTodayMood] = useState<any>(null)

  useEffect(() => {
    fetchTodayMood()
  }, [userId])

  const fetchTodayMood = async () => {
    const today = new Date().toISOString().split('T')[0]
    const { data } = await supabase
      .from('mood_entries')
      .select('*')
      .eq('user_id', userId)
      .gte('created_at', `${today}T00:00:00`)
      .order('created_at', { ascending: false })
      .limit(1)

    if (data && data.length > 0) {
      setTodayMood(data[0])
      setSelectedMood(data[0].mood_button)
      setNotes(data[0].journal_text || '')
    }
  }

  const handleMoodSelect = async (moodId: string) => {
    setSelectedMood(moodId)
    setLoading(true)

    try {
      if (todayMood) {
        // Update existing entry
        await supabase
          .from('mood_entries')
          .update({
            mood_button: moodId,
            journal_text: notes,
            updated_at: new Date().toISOString(),
          })
          .eq('id', todayMood.id)
      } else {
        // Create new entry
        const { data: newEntry } = await supabase
          .from('mood_entries')
          .insert([
            {
              user_id: userId,
              mood_button: moodId,
              journal_text: notes,
              sentiment_score: 0,
            },
          ])
          .select()

        if (newEntry) {
          setTodayMood(newEntry[0])
        }
      }
    } catch (error) {
      console.error('Error saving mood:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleNotesChange = async (text: string) => {
    setNotes(text)

    // Auto-save notes if mood entry exists
    if (todayMood) {
      try {
        await supabase
          .from('mood_entries')
          .update({
            journal_text: text,
          })
          .eq('id', todayMood.id)
      } catch (error) {
        console.error('Error saving notes:', error)
      }
    }
  }

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader>
        <CardTitle>How are you feeling today?</CardTitle>
        <CardDescription>Quick mood check-in with optional journaling</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Mood Buttons */}
        <div className="grid grid-cols-5 gap-2">
          {MOODS.map((mood) => (
            <button
              key={mood.id}
              onClick={() => handleMoodSelect(mood.id)}
              disabled={loading}
              className={`p-3 rounded-lg transition-all ${
                selectedMood === mood.id
                  ? 'ring-2 ring-blue-500 shadow-lg'
                  : 'hover:shadow-md'
              } ${mood.color}`}
            >
              <div className="text-3xl mb-1">{mood.icon}</div>
              <div className="text-xs font-medium">{mood.label}</div>
            </button>
          ))}
        </div>

        {/* Journal Entry */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Journal (optional)</label>
          <Textarea
            placeholder="What's on your mind? How are you feeling about your work today?"
            value={notes}
            onChange={(e) => handleNotesChange(e.target.value)}
            className="resize-none h-24"
          />
          <p className="text-xs text-slate-500">Your feelings will be analyzed for insights</p>
        </div>

        {/* Mood Stats */}
        {todayMood && (
          <div className="bg-blue-50 dark:bg-blue-950 rounded-lg p-4">
            <p className="text-sm text-slate-700 dark:text-slate-300">
              ✓ Mood recorded at {new Date(todayMood.created_at).toLocaleTimeString()}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
