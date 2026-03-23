'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CheckCircle2, Circle, AlertCircle } from 'lucide-react'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

interface Assignment {
  id: string
  title: string
  priority: 'high' | 'medium' | 'low'
  due_date: string
  completed: boolean
}

interface AssignmentOverviewProps {
  userId: string
}

export function AssignmentOverview({ userId }: AssignmentOverviewProps) {
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAssignments()
  }, [userId])

  const fetchAssignments = async () => {
    try {
      const { data } = await supabase
        .from('assignments')
        .select('*')
        .eq('user_id', userId)
        .eq('completed', false)
        .order('due_date', { ascending: true })
        .limit(5)

      if (data) {
        setAssignments(data)
      }
    } catch (error) {
      console.error('Error fetching assignments:', error)
    } finally {
      setLoading(false)
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'
      case 'medium':
        return 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200'
      case 'low':
        return 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200'
      default:
        return 'bg-slate-100 dark:bg-slate-700'
    }
  }

  const getDaysUntilDue = (dueDate: string) => {
    const today = new Date()
    const due = new Date(dueDate)
    const diff = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    return diff
  }

  const isUrgent = (daysUntil: number) => daysUntil <= 2

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader>
        <CardTitle>Upcoming Assignments</CardTitle>
        <CardDescription>Your next tasks prioritized by urgency</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="text-center py-8 text-slate-500">Loading assignments...</div>
        ) : assignments.length === 0 ? (
          <div className="text-center py-8">
            <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-3" />
            <p className="text-slate-600 dark:text-slate-400">
              No pending assignments! Great work! 🎉
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {assignments.map((assignment) => {
              const daysUntil = getDaysUntilDue(assignment.due_date)
              const urgent = isUrgent(daysUntil)

              return (
                <div
                  key={assignment.id}
                  className={`p-4 rounded-lg border-l-4 ${
                    urgent ? 'border-l-red-500 bg-red-50 dark:bg-red-950' : 'border-l-blue-500 bg-slate-50 dark:bg-slate-800'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-semibold text-slate-900 dark:text-white mb-1">
                        {assignment.title}
                      </h4>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        Due: {new Date(assignment.due_date).toLocaleDateString()} {daysUntil >= 0 && `(in ${daysUntil} days)`}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getPriorityColor(assignment.priority)}>
                        {assignment.priority}
                      </Badge>
                      {urgent && (
                        <AlertCircle className="w-5 h-5 text-red-500" />
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
