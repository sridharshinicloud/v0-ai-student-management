'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import { Sidebar } from '@/components/sidebar'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { AlertCircle, Music, Zap, Wind, Coffee } from 'lucide-react'

interface BreakActivity {
  id: string
  type: 'walk' | 'stretch' | 'breathing' | 'meditation' | 'music' | 'snack'
  duration: number
  completed_at: string
  user_id: string
}

const BREAK_ACTIVITIES = [
  {
    type: 'walk',
    name: 'Take a Walk',
    description: 'Get some fresh air and movement. Walk around your space for 5-10 minutes.',
    icon: Zap,
    duration: 10,
    benefits: ['Improves circulation', 'Boosts energy', 'Clears mind'],
  },
  {
    type: 'stretch',
    name: 'Stretch',
    description: 'Loosen your muscles with gentle stretches. Focus on neck, shoulders, and back.',
    icon: Wind,
    duration: 5,
    benefits: ['Reduces tension', 'Improves posture', 'Prevents stiffness'],
  },
  {
    type: 'breathing',
    name: 'Breathing Exercise',
    description: 'Practice deep breathing to calm your nervous system. Try 4-7-8 breathing.',
    icon: Wind,
    duration: 3,
    benefits: ['Reduces anxiety', 'Improves focus', 'Lowers stress'],
  },
  {
    type: 'meditation',
    name: 'Meditation',
    description: 'Take 5-10 minutes to meditate and center yourself. Use a guided app if helpful.',
    icon: AlertCircle,
    duration: 10,
    benefits: ['Mental clarity', 'Emotional balance', 'Inner peace'],
  },
  {
    type: 'music',
    name: 'Listen to Music',
    description: 'Play your favorite music or explore a calming playlist to uplift your mood.',
    icon: Music,
    duration: 5,
    benefits: ['Mood boost', 'Stress relief', 'Creative inspiration'],
  },
  {
    type: 'snack',
    name: 'Healthy Snack',
    description: 'Grab some water and a healthy snack to refuel your body and mind.',
    icon: Coffee,
    duration: 5,
    benefits: ['Energy boost', 'Better focus', 'Physical wellness'],
  },
]

export default function BreaksPage() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [activities, setActivities] = useState<BreakActivity[]>([])
  const [selectedActivity, setSelectedActivity] = useState<string | null>(null)
  const [isStarting, setIsStarting] = useState(false)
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
    await fetchActivities(session.user.id)
  }

  const fetchActivities = async (userId: string) => {
    const { data, error } = await supabase
      .from('break_activities')
      .select('*')
      .eq('user_id', userId)
      .order('completed_at', { ascending: false })

    if (!error && data) {
      setActivities(data)
    }
    setLoading(false)
  }

  const handleActivityStart = async (activityType: string) => {
    const activity = BREAK_ACTIVITIES.find((a) => a.type === activityType)
    if (!activity) return

    setSelectedActivity(activityType)
    setIsStarting(true)

    // Show activity instructions for the duration
    await new Promise((resolve) => setTimeout(resolve, activity.duration * 1000))

    // Record the activity
    try {
      const { error } = await supabase.from('break_activities').insert([
        {
          user_id: user.id,
          type: activityType,
          duration: activity.duration,
        },
      ])

      if (error) throw error

      await fetchActivities(user.id)
    } catch (err) {
      console.error('Failed to record activity', err)
    }

    setSelectedActivity(null)
    setIsStarting(false)
  }

  const getTodaysActivities = () => {
    const today = new Date().toDateString()
    return activities.filter((a) => new Date(a.completed_at).toDateString() === today)
  }

  const getActivityCount = (type: string) => {
    return activities.filter((a) => a.type === type).length
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-pulse">Loading...</div>
      </div>
    )
  }

  const todaysActivities = getTodaysActivities()

  return (
    <div className="flex">
      <Sidebar />

      <main className="flex-1 lg:ml-0 pt-16 lg:pt-0">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Break Activities</h1>
            <p className="text-slate-600 dark:text-slate-400">
              Recharge your mind and body with short, focused break activities
            </p>
          </div>

          {/* Active Activity */}
          {selectedActivity && isStarting && (
            <Card className="mb-8 border-2 border-green-200 dark:border-green-900">
              <CardHeader>
                <CardTitle className="text-2xl">
                  {BREAK_ACTIVITIES.find((a) => a.type === selectedActivity)?.name}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <p className="text-lg text-center text-slate-700 dark:text-slate-300">
                    {BREAK_ACTIVITIES.find((a) => a.type === selectedActivity)?.description}
                  </p>

                  <div className="bg-green-50 dark:bg-green-950 rounded-lg p-6">
                    <h4 className="font-semibold mb-3">Benefits:</h4>
                    <ul className="space-y-2">
                      {BREAK_ACTIVITIES.find((a) => a.type === selectedActivity)?.benefits.map(
                        (benefit) => (
                          <li key={benefit} className="flex items-center gap-2">
                            <span className="text-green-600 dark:text-green-400">✓</span>
                            {benefit}
                          </li>
                        )
                      )}
                    </ul>
                  </div>

                  <div className="text-center">
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Take your time and enjoy this break. You've earned it!
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                  Today's Breaks
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{todaysActivities.length}</div>
                <p className="text-xs text-slate-500 mt-1">Activities completed</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                  Total Break Time
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {todaysActivities.reduce((sum, a) => sum + a.duration, 0)}m
                </div>
                <p className="text-xs text-slate-500 mt-1">Today</p>
              </CardContent>
            </Card>
          </div>

          {/* Activity Options */}
          <div className="mb-8">
            <h2 className="text-xl font-bold mb-4 text-slate-900 dark:text-white">
              Choose a Break Activity
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {BREAK_ACTIVITIES.map((activity) => {
                const Icon = activity.icon
                const count = getActivityCount(activity.type)
                return (
                  <Card
                    key={activity.type}
                    className="hover:shadow-lg transition-shadow"
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <CardTitle className="text-lg flex items-center gap-2">
                          <Icon className="w-5 h-5 text-blue-600" />
                          {activity.name}
                        </CardTitle>
                        <span className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 py-1 rounded">
                          {activity.duration}m
                        </span>
                      </div>
                      <CardDescription>{activity.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div>
                          <p className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">
                            Benefits:
                          </p>
                          <ul className="space-y-1 text-sm">
                            {activity.benefits.map((benefit) => (
                              <li key={benefit} className="flex items-center gap-2">
                                <span className="text-green-600">•</span>
                                {benefit}
                              </li>
                            ))}
                          </ul>
                        </div>

                        <Button
                          onClick={() => handleActivityStart(activity.type)}
                          disabled={isStarting}
                          className="w-full bg-blue-600 hover:bg-blue-700"
                        >
                          {isStarting && selectedActivity === activity.type
                            ? 'Activity in Progress...'
                            : `Start ${activity.duration}m`}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </div>

          {/* Activity History */}
          {activities.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Recent Activities</CardTitle>
                <CardDescription>
                  Last 10 break activities you've completed
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {activities.slice(0, 10).map((activity) => {
                    const activityInfo = BREAK_ACTIVITIES.find(
                      (a) => a.type === activity.type
                    )
                    const Icon = activityInfo?.icon || AlertCircle
                    return (
                      <div
                        key={activity.id}
                        className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900 rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <Icon className="w-5 h-5 text-blue-600" />
                          <div>
                            <p className="font-medium">{activityInfo?.name}</p>
                            <p className="text-sm text-slate-600 dark:text-slate-400">
                              {new Date(activity.completed_at).toLocaleString()}
                            </p>
                          </div>
                        </div>
                        <span className="text-sm font-medium text-blue-600">
                          {activity.duration}m
                        </span>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  )
}
