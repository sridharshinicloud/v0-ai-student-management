'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { AlertCircle, Music, Gamepad2, Wind } from 'lucide-react'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

interface BreakRecommendationProps {
  userId: string
}

export function BreakRecommendation({ userId }: BreakRecommendationProps) {
  const [needsBreak, setNeedsBreak] = useState(false)
  const [recommendation, setRecommendation] = useState<string>('')
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    checkBreakNeeded()
  }, [userId])

  const checkBreakNeeded = async () => {
    try {
      // Get user's mood trend
      const today = new Date().toISOString().split('T')[0]
      const { data: moods } = await supabase
        .from('mood_entries')
        .select('sentiment_score')
        .eq('user_id', userId)
        .gte('created_at', `${today}T00:00:00`)

      // Get focus time
      const { data: focusSessions } = await supabase
        .from('focus_sessions')
        .select('duration_minutes')
        .eq('user_id', userId)
        .gte('started_at', `${today}T00:00:00`)

      const totalFocus = focusSessions?.reduce((sum, s) => sum + (s.duration_minutes || 0), 0) || 0
      const avgMood = moods?.length ? moods.reduce((sum, m) => sum + (m.sentiment_score || 0), 0) / moods.length : 0

      // Recommend break if focused for 60+ minutes or mood is low
      if (totalFocus >= 60 || avgMood < -0.3) {
        setNeedsBreak(true)
        if (avgMood < -0.3) {
          setRecommendation('meditation')
        } else {
          setRecommendation('music')
        }
      }
    } catch (error) {
      console.error('Error checking break need:', error)
    }
  }

  const getRecommendationDetails = () => {
    switch (recommendation) {
      case 'music':
        return {
          title: 'Take a Music Break',
          description: 'Listen to your favorite playlist or some chill beats',
          icon: Music,
        }
      case 'meditation':
        return {
          title: 'Try a Meditation',
          description: 'A short breathing exercise to calm your mind',
          icon: Wind,
        }
      case 'game':
        return {
          title: 'Play a Game',
          description: 'A quick mental break with a fun game',
          icon: Gamepad2,
        }
      default:
        return {
          title: 'Take a Break',
          description: 'You deserve a moment to recharge',
          icon: AlertCircle,
        }
    }
  }

  const details = getRecommendationDetails()
  const Icon = details.icon

  return (
    <Card
      className={`border-0 shadow-lg ${
        needsBreak ? 'border-l-4 border-l-orange-500 bg-orange-50 dark:bg-orange-950' : ''
      }`}
    >
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {needsBreak && <AlertCircle className="w-5 h-5 text-orange-500" />}
          Break Suggestion
        </CardTitle>
        <CardDescription>Take care of yourself</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {needsBreak ? (
          <>
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <Icon className="w-8 h-8 text-orange-500" />
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">{details.title}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {details.description}
                  </p>
                </div>
              </div>
            </div>

            <Button
              onClick={() => setNeedsBreak(false)}
              className="w-full bg-orange-600 hover:bg-orange-700"
            >
              Take a Break Now
            </Button>
          </>
        ) : (
          <div className="text-center py-4">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              You're doing great! Keep up the momentum. 💪
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
