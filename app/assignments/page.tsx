'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@supabase/supabase-js'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Navbar } from '@/components/navbar'
import { AlertCircle, Plus, Trash2, CheckCircle2, Circle } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

interface Assignment {
  id: string
  title: string
  description: string
  due_date: string
  priority: 'high' | 'medium' | 'low'
  completed: boolean
}

export default function AssignmentsPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [loading, setLoading] = useState(true)
  const [userName, setUserName] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    due_date: '',
    priority: 'medium' as const,
  })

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
    await fetchAssignments(session.user.id)
  }

  const fetchAssignments = async (userId: string) => {
    try {
      const { data } = await supabase
        .from('assignments')
        .select('*')
        .eq('user_id', userId)
        .order('due_date', { ascending: true })

      if (data) {
        setAssignments(data)
      }
    } catch (error) {
      console.error('Error fetching assignments:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async () => {
    if (!formData.title || !formData.due_date) {
      alert('Please fill in all required fields')
      return
    }

    try {
      const { data } = await supabase
        .from('assignments')
        .insert([
          {
            user_id: user.id,
            ...formData,
          },
        ])
        .select()

      if (data) {
        setAssignments([...assignments, data[0]])
        setFormData({ title: '', description: '', due_date: '', priority: 'medium' })
        setIsOpen(false)
      }
    } catch (error) {
      console.error('Error creating assignment:', error)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await supabase.from('assignments').delete().eq('id', id)
      setAssignments(assignments.filter((a) => a.id !== id))
    } catch (error) {
      console.error('Error deleting assignment:', error)
    }
  }

  const handleToggleComplete = async (assignment: Assignment) => {
    try {
      await supabase
        .from('assignments')
        .update({ completed: !assignment.completed })
        .eq('id', assignment.id)

      setAssignments(
        assignments.map((a) => (a.id === assignment.id ? { ...a, completed: !a.completed } : a))
      )
    } catch (error) {
      console.error('Error updating assignment:', error)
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
        return ''
    }
  }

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

  const completedCount = assignments.filter((a) => a.completed).length
  const pendingCount = assignments.filter((a) => !a.completed).length

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-slate-900 dark:to-slate-800">
      <Navbar userName={userName} onLogout={handleLogout} />

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2">
                Assignments
              </h1>
              <p className="text-slate-600 dark:text-slate-400">
                Manage and track all your course assignments
              </p>
            </div>
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
              <DialogTrigger asChild>
                <Button className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="w-4 h-4 mr-2" />
                  New Assignment
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Assignment</DialogTitle>
                  <DialogDescription>Add a new assignment to track</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Title *</label>
                    <Input
                      placeholder="Assignment title"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Description</label>
                    <Textarea
                      placeholder="Assignment details"
                      value={formData.description}
                      onChange={(e) =>
                        setFormData({ ...formData, description: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Due Date *</label>
                    <Input
                      type="date"
                      value={formData.due_date}
                      onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Priority</label>
                    <select
                      className="w-full px-3 py-2 border rounded-md dark:bg-slate-800 dark:border-slate-600"
                      value={formData.priority}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          priority: e.target.value as 'high' | 'medium' | 'low',
                        })
                      }
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                  <Button onClick={handleCreate} className="w-full bg-blue-600 hover:bg-blue-700">
                    Create Assignment
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4">
            <Card className="border-0">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                  Pending
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{pendingCount}</div>
              </CardContent>
            </Card>
            <Card className="border-0">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                  Completed
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-600">{completedCount}</div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Assignments List */}
        <div className="space-y-4">
          {assignments.length === 0 ? (
            <Card className="border-0 text-center py-12">
              <p className="text-slate-600 dark:text-slate-400">
                No assignments yet. Create one to get started!
              </p>
            </Card>
          ) : (
            assignments.map((assignment) => (
              <Card
                key={assignment.id}
                className={`border-0 ${
                  assignment.completed
                    ? 'bg-green-50 dark:bg-green-950 opacity-75'
                    : 'hover:shadow-lg transition-shadow'
                }`}
              >
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4 flex-1">
                      <button
                        onClick={() => handleToggleComplete(assignment)}
                        className="mt-1 text-slate-400 hover:text-blue-600 transition"
                      >
                        {assignment.completed ? (
                          <CheckCircle2 className="w-6 h-6 text-green-600" />
                        ) : (
                          <Circle className="w-6 h-6" />
                        )}
                      </button>
                      <div className="flex-1">
                        <h3
                          className={`font-semibold text-lg ${
                            assignment.completed
                              ? 'line-through text-slate-500'
                              : 'text-slate-900 dark:text-white'
                          }`}
                        >
                          {assignment.title}
                        </h3>
                        {assignment.description && (
                          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                            {assignment.description}
                          </p>
                        )}
                        <div className="flex items-center gap-3 mt-3">
                          <Badge className={getPriorityColor(assignment.priority)}>
                            {assignment.priority} priority
                          </Badge>
                          <span className="text-sm text-slate-600 dark:text-slate-400">
                            Due: {new Date(assignment.due_date).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDelete(assignment.id)}
                      className="text-slate-400 hover:text-red-600 transition"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </main>
    </div>
  )
}
