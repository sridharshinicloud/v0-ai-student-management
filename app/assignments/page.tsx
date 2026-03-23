'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import { Sidebar } from '@/components/sidebar'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { CheckCircle2, Clock, AlertTriangle, Plus, Trash2 } from 'lucide-react'

interface Assignment {
  id: string
  title: string
  description: string
  due_date: string
  priority: 'low' | 'medium' | 'high'
  status: 'pending' | 'completed'
  user_id: string
}

export default function AssignmentsPage() {
  const [user, setUser] = useState<any>(null)
  const [assignments, setAssignments] = useState<Assignment[]>([])

  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    due_date: '',
    priority: 'medium' as const,
  })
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
    await fetchAssignments(session.user.id)
  }

  const fetchAssignments = async (userId: string) => {
    const { data, error } = await supabase
      .from('assignments')
      .select('*')
      .eq('user_id', userId)
      .order('due_date', { ascending: true })

    if (!error && data) {
      setAssignments(data)
    }
    setLoading(false)
  }

  const handleAddAssignment = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.title || !formData.due_date) {
      alert('Please fill in all required fields')
      return
    }

    const { error } = await supabase.from('assignments').insert([
      {
        ...formData,
        user_id: user.id,
        status: 'pending',
      },
    ])

    if (error) {
      alert('Failed to add assignment: ' + error.message)
      return
    }

    setFormData({ title: '', description: '', due_date: '', priority: 'medium' })
    setFormOpen(false)
    await fetchAssignments(user.id)
  }

  const handleToggleComplete = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'completed' ? 'pending' : 'completed'

    const { error } = await supabase
      .from('assignments')
      .update({ status: newStatus })
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) {
      alert('Failed to update assignment')
      return
    }

    await fetchAssignments(user.id)
  }

  const handleDeleteAssignment = async (id: string) => {
    const { error } = await supabase
      .from('assignments')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) {
      alert('Failed to delete assignment')
      return
    }

    await fetchAssignments(user.id)
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
      case 'medium':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200'
      case 'low':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      default:
        return 'bg-slate-100 text-slate-800'
    }
  }

  const getDaysUntilDue = (dueDate: string) => {
    const today = new Date()
    const due = new Date(dueDate)
    const diffTime = due.getTime() - today.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  const sortedAssignments = [...assignments].sort((a, b) => {
    if (a.status !== b.status) return a.status === 'pending' ? -1 : 1
    return new Date(a.due_date).getTime() - new Date(b.due_date).getTime()
  })

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-pulse">Loading...</div>
      </div>
    )
  }

  return (
    <div className="flex">
      <Sidebar />

      <main className="flex-1 lg:ml-0 pt-16 lg:pt-0">
        <div className="container mx-auto px-4 py-8">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Assignments</h1>
              <p className="text-slate-600 dark:text-slate-400">Manage and track your assignments</p>
            </div>
            <Button
              onClick={() => setFormOpen(!formOpen)}
              className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              New Assignment
            </Button>
          </div>

          {/* Add Assignment Form */}
          {formOpen && (
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Add New Assignment</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAddAssignment} className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Title *</label>
                    <Input
                      value={formData.title}
                      onChange={(e) =>
                        setFormData({ ...formData, title: e.target.value })
                      }
                      placeholder="e.g., Math Project"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium">Description</label>
                    <Input
                      value={formData.description}
                      onChange={(e) =>
                        setFormData({ ...formData, description: e.target.value })
                      }
                      placeholder="Optional details"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium">Due Date *</label>
                      <Input
                        type="date"
                        value={formData.due_date}
                        onChange={(e) =>
                          setFormData({ ...formData, due_date: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium">Priority</label>
                      <select
                        value={formData.priority}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            priority: e.target.value as 'low' | 'medium' | 'high',
                          })
                        }
                        className="w-full px-3 py-2 border rounded-md"
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                      Add Assignment
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setFormOpen(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {/* Assignments List */}
          <div className="space-y-4">
            {sortedAssignments.length === 0 ? (
              <Alert>
                <AlertDescription>
                  No assignments yet. Click "New Assignment" to get started!
                </AlertDescription>
              </Alert>
            ) : (
              sortedAssignments.map((assignment) => {
                const daysUntil = getDaysUntilDue(assignment.due_date)
                const isUrgent = daysUntil <= 3 && assignment.status === 'pending'

                return (
                  <Card
                    key={assignment.id}
                    className={`${
                      assignment.status === 'completed'
                        ? 'opacity-60'
                        : isUrgent
                          ? 'border-red-300 bg-red-50 dark:bg-red-950'
                          : ''
                    }`}
                  >
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <button
                              onClick={() =>
                                handleToggleComplete(assignment.id, assignment.status)
                              }
                              className="flex-shrink-0"
                            >
                              {assignment.status === 'completed' ? (
                                <CheckCircle2 className="w-6 h-6 text-green-600" />
                              ) : (
                                <div className="w-6 h-6 border-2 border-slate-300 rounded-full" />
                              )}
                            </button>
                            <h3
                              className={`text-lg font-semibold ${
                                assignment.status === 'completed'
                                  ? 'line-through text-slate-500'
                                  : ''
                              }`}
                            >
                              {assignment.title}
                            </h3>
                          </div>

                          {assignment.description && (
                            <p className="text-slate-600 dark:text-slate-400 text-sm mb-3">
                              {assignment.description}
                            </p>
                          )}

                          <div className="flex items-center gap-3 flex-wrap">
                            <Badge className={getPriorityColor(assignment.priority)}>
                              {assignment.priority.toUpperCase()}
                            </Badge>

                            <div className="flex items-center gap-1 text-sm text-slate-600 dark:text-slate-400">
                              <Clock className="w-4 h-4" />
                              {new Date(assignment.due_date).toLocaleDateString()}
                              {assignment.status === 'pending' && (
                                <span
                                  className={
                                    isUrgent ? 'text-red-600 font-semibold' : ''
                                  }
                                >
                                  ({daysUntil} days)
                                </span>
                              )}
                            </div>

                            {isUrgent && (
                              <div className="flex items-center gap-1 text-sm text-red-600">
                                <AlertTriangle className="w-4 h-4" />
                                Due soon!
                              </div>
                            )}
                          </div>
                        </div>

                        <button
                          onClick={() => handleDeleteAssignment(assignment.id)}
                          className="text-slate-400 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </CardContent>
                  </Card>
                )
              })
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
