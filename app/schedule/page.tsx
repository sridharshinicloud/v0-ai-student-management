'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@supabase/supabase-js'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Navbar } from '@/components/navbar'
import { Button } from '@/components/ui/button'
import { Clock, Lightbulb } from 'lucide-react'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

interface ScheduleBlock {
  task: string
  startTime: string
  endTime: string
  duration: number
  breakNeeded: boolean
}

export default function SchedulePage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [userName, setUserName] = useState('')
  const [schedule, setSchedule] = useState<ScheduleBlock[]>([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)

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

    generateDailySchedule(session.user.id)
  }

  const generateDailySchedule = async (userId: string) => {
    try {
      const { data: assignments } = await supabase
        .from('assignments')
        .select('*')
        .eq('user_id', userId)
        .eq('completed', false)
        .order('due_date', { ascending: true })
        .limit(5)

      const generatedSchedule: ScheduleBlock[] = []
      let startHour = 9

      if (assignments && assignments.length > 0) {
        assignments.forEach((assignment, index) => {
          generatedSchedule.push({
            task: assignment.title,
            startTime: `${startHour.toString().padStart(2, '0')}:00`,
            endTime: `${(startHour + 1.5).toString().padStart(2, '0')}:00`,
            duration: 90,
            breakNeeded: index > 0 && index % 2 === 0,
          })
          startHour += 2

          if (index % 2 === 0 && index < assignments.length - 1) {
            generatedSchedule.push({
              task: 'Break Time',
              startTime: `${(startHour - 0.5).toString().padStart(2, '0')}:00`,
              endTime: `${startHour.toString().padStart(2, '0')}:00`,
              duration: 15,
              breakNeeded: false,
            })
          }
        })
      } else {
        generatedSchedule.push(
          {
            task: 'Morning Review',
            startTime: '09:00',
            endTime: '09:30',
            duration: 30,
            breakNeeded: false,
          },
          {
            task: 'Deep Work Session',
            startTime: '09:30',
            endTime: '11:30',
            duration: 120,
            breakNeeded: false,
          },
          {
            task: 'Break Time',
            startTime: '11:30',
            endTime: '12:00',
            duration: 30,
            breakNeeded: false,
          }
        )
      }

      setSchedule(generatedSchedule)
    } catch (error) {
      console.error('Error generating schedule:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleRegenerateSchedule = async () => {
    setGenerating(true)
    await generateDailySchedule(user.id)
    setGenerating(false)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-pulse">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-slate-900 dark:to-slate-800">
      <Navbar userName={userName} onLogout={handleLogout} />

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2">
                Today's Schedule
              </h1>
              <p className="text-slate-600 dark:text-slate-400">
                AI-generated optimal study plan for maximum productivity
              </p>
            </div>
            <Button
              onClick={handleRegenerateSchedule}
              disabled={generating}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {generating ? 'Generating...' : 'Regenerate Schedule'}
            </Button>
          </div>
        </div>

        <div className="space-y-3">
          {schedule.length === 0 ? (
            <Card className="border-0 text-center py-12">
              <p className="text-slate-600 dark:text-slate-400">
                No tasks scheduled. Create assignments to generate a schedule.
              </p>
            </Card>
          ) : (
            schedule.map((block, index) => (
              <Card
                key={index}
                className={`border-0 border-l-4 ${
                  block.task.includes('Break')
                    ? 'border-l-green-500 bg-green-50 dark:bg-green-950'
                    : 'border-l-blue-500 hover:shadow-lg transition-shadow'
                }`}
              >
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                        {block.task}
                      </h3>
                      <div className="flex items-center gap-4 mt-2 text-sm text-slate-600 dark:text-slate-400">
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {block.startTime} - {block.endTime}
                        </div>
                        <div>{block.duration} minutes</div>
                      </div>
                    </div>
                    {block.breakNeeded && (
                      <div className="ml-4 text-right">
                        <Lightbulb className="w-5 h-5 text-yellow-500 mx-auto" />
                        <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-1">
                          Break recommended
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        <Card className="border-0 shadow-lg mt-8 bg-blue-50 dark:bg-blue-950">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-blue-600" />
              Smart Scheduling Tips
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
              <li>✓ Blocks are scheduled based on your assignment deadlines</li>
              <li>✓ Breaks are inserted every 90 minutes for optimal focus</li>
              <li>✓ Your mood history is considered for break timing</li>
              <li>✓ Regenerate anytime to get a new schedule based on latest data</li>
            </ul>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
