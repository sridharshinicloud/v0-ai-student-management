'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import { Sidebar } from '@/components/sidebar'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { AlertCircle, TrendingUp, Activity, Brain as BrainIcon } from 'lucide-react'
import Link from 'next/link'

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalAssignments: 0,
    completedAssignments: 0,
    upcomingDueDate: null as string | null,
    currentMood: null as string | null,
    focusTime: 0,
  })
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const checkAuth = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession()

      if (!session) {
        router.push('/auth/login')
        return
      }

      setUser(session.user)

      // Fetch stats
      const [
        { data: assignments },
        { data: moods },
        { data: focusSessions },
      ] = await Promise.all([
        supabase
          .from('assignments')
          .select('*')
          .eq('user_id', session.user.id),
        supabase
          .from('mood_entries')
          .select('*')
          .eq('user_id', session.user.id)
          .order('created_at', { ascending: false })
          .limit(1),
        supabase
          .from('focus_sessions')
          .select('*')
          .eq('user_id', session.user.id),
      ])

      const completed = assignments?.filter((a) => a.status === 'completed').length || 0
      const upcoming = assignments
        ?.filter((a) => a.status !== 'completed')
        .sort((a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime())[0]?.due_date

      const totalFocusTime = focusSessions?.reduce((acc, session) => {
        const duration = new Date(session.end_time).getTime() - new Date(session.start_time).getTime()
        return acc + duration
      }, 0) || 0

      setStats({
        totalAssignments: assignments?.length || 0,
        completedAssignments: completed,
        upcomingDueDate: upcoming || null,
        currentMood: moods?.[0]?.mood || null,
        focusTime: Math.round(totalFocusTime / (1000 * 60)), // Convert to minutes
      })

      setLoading(false)
    }

    checkAuth()
  }, [supabase, router])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-pulse text-center">
          <h1 className="text-2xl font-bold">Loading...</h1>
        </div>
      </div>
    )
  }

  return (
    <div className="flex">
      <Sidebar />

      <main className="flex-1 lg:ml-0 pt-16 lg:pt-0">
        <div className="container mx-auto px-4 py-8">
          {/* Welcome Section */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
              Welcome back, {user?.user_metadata?.full_name || 'Student'}!
            </h1>
            <p className="text-slate-600 dark:text-slate-400">
              Here's your overview for today
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                  Assignments
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {stats.completedAssignments}/{stats.totalAssignments}
                </div>
                <p className="text-xs text-slate-500 mt-1">Completed</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                  Focus Time
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {Math.round(stats.focusTime / 60)}h
                </div>
                <p className="text-xs text-slate-500 mt-1">This week</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                  Current Mood
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold capitalize">
                  {stats.currentMood || '—'}
                </div>
                <p className="text-xs text-slate-500 mt-1">Latest entry</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                  Next Deadline
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {stats.upcomingDueDate
                    ? new Date(stats.upcomingDueDate).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })
                    : '—'}
                </div>
                <p className="text-xs text-slate-500 mt-1">Coming up</p>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card className="border-2 border-blue-200 dark:border-blue-900">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-blue-600" />
                  Add Assignment
                </CardTitle>
                <CardDescription>Track a new assignment or task</CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/assignments">
                  <Button className="w-full bg-blue-600 hover:bg-blue-700">
                    Create Assignment
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="border-2 border-purple-200 dark:border-purple-900">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BrainIcon className="w-5 h-5 text-purple-600" />
                  Check In
                </CardTitle>
                <CardDescription>Log how you're feeling</CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/mood">
                  <Button className="w-full bg-purple-600 hover:bg-purple-700">
                    Log Mood
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="border-2 border-amber-200 dark:border-amber-900">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="w-5 h-5 text-amber-600" />
                  Focus Mode
                </CardTitle>
                <CardDescription>Start a focused work session</CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/focus">
                  <Button className="w-full bg-amber-600 hover:bg-amber-700">
                    Start Focus
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>

          {/* Suggestions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Recommendations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {stats.totalAssignments > 0 && (
                  <Alert>
                    <AlertDescription>
                      You have {stats.totalAssignments - stats.completedAssignments} pending assignments. 
                      {stats.upcomingDueDate && ` The next one is due on ${new Date(stats.upcomingDueDate).toLocaleDateString()}.`}
                    </AlertDescription>
                  </Alert>
                )}
                {stats.currentMood && (
                  <Alert>
                    <AlertDescription>
                      Your recent mood was '{stats.currentMood}'. {
                        stats.currentMood === 'stressed' || stats.currentMood === 'anxious'
                          ? 'Consider taking a break with our break activities to recharge.'
                          : 'Great! Keep up the momentum.'
                      }
                    </AlertDescription>
                  </Alert>
                )}
                {stats.focusTime < 300 && (
                  <Alert>
                    <AlertDescription>
                      You've logged less than 5 hours of focus time this week. Try activating focus mode to boost productivity.
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
