'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Zap, Clock, TrendingUp } from 'lucide-react'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

interface FocusStatusProps {
  userId: string
}

export function FocusStatus({ userId }: FocusStatusProps) {
  const [isFocused, setIsFocused] = useState(false)
  const [focusTime, setFocusTime] = useState(0)
  const [totalFocusToday, setTotalFocusToday] = useState(0)

  useEffect(() => {
    fetchFocusStats()
    const interval = setInterval(() => {
      if (isFocused) {
        setFocusTime((prev) => prev + 1)
      }
    }, 1000)
    return () => clearInterval(interval)
  }, [isFocused, userId])

  const fetchFocusStats = async () => {
    const today = new Date().toISOString().split('T')[0]
    const { data } = await supabase
      .from('focus_sessions')
      .select('duration_minutes')
      .eq('user_id', userId)
      .gte('started_at', `${today}T00:00:00`)

    if (data) {
      const total = data.reduce((sum, session) => sum + (session.duration_minutes || 0), 0)
      setTotalFocusToday(total)
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const handleFocusToggle = () => {
    setIsFocused(!isFocused)
    if (isFocused) {
      const minutes = Math.floor(focusTime / 60)
      // Save to database
      saveFocusSession(minutes)
      setFocusTime(0)
      setTotalFocusToday((prev) => prev + minutes)
    }
  }

  const saveFocusSession = async (minutes: number) => {
    try {
      await supabase.from('focus_sessions').insert([
        {
          user_id: userId,
          duration_minutes: minutes,
          started_at: new Date().toISOString(),
          ended_at: new Date().toISOString(),
        },
      ])
    } catch (error) {
      console.error('Error saving focus session:', error)
    }
  }

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader>
        <CardTitle>Focus Mode</CardTitle>
        <CardDescription>Stay on track with deep work sessions</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Status */}
        <div className="text-center">
          <div className={`text-4xl font-bold mb-2 ${isFocused ? 'text-blue-600' : 'text-slate-400'}`}>
            {formatTime(focusTime)}
          </div>
          <Badge variant={isFocused ? 'default' : 'outline'} className="mx-auto">
            {isFocused ? '🎯 Focused' : '⏸️ Not Focused'}
          </Badge>
        </div>

        {/* Toggle Button */}
        <Button
          onClick={handleFocusToggle}
          className={`w-full ${isFocused ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'}`}
        >
          <Zap className="w-4 h-4 mr-2" />
          {isFocused ? 'End Focus Session' : 'Start Focus Mode'}
        </Button>

        {/* Today's Stats */}
        <div className="bg-blue-50 dark:bg-blue-950 rounded-lg p-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-blue-600" />
            <div>
              <p className="text-xs text-slate-600 dark:text-slate-400">Today's Focus Time</p>
              <p className="font-bold text-blue-600">{totalFocusToday} minutes</p>
            </div>
          </div>
        </div>

        {/* Tips */}
        <div className="text-sm text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800 p-3 rounded">
          💡 Tip: Use focus mode to block distractions and maintain deep work sessions
        </div>
      </CardContent>
    </Card>
  )
}
