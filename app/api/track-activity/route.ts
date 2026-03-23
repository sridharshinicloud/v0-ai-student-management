import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  {
    auth: {
      persistSession: false,
    },
  }
)

export async function POST(req: Request) {
  try {
    const { userId, apps, websites, isActive, focusMode } = await req.json()

    // Get user from auth header
    const authHeader = req.headers.get('authorization')
    const token = authHeader?.replace('Bearer ', '')

    if (!token) {
      return Response.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Log activity
    const { error } = await supabase
      .from('activity_logs')
      .insert({
        user_id: userId,
        apps_active: apps || [],
        websites_active: websites || [],
        is_active: isActive,
        focus_mode_active: focusMode,
        timestamp: new Date().toISOString(),
      })

    if (error) throw error

    // Check if should trigger focus mode or break
    const shouldFocusMode = isActive && apps?.length > 0 && focusMode
    const shouldTakeBreak = isActive && apps?.length === 0

    return Response.json({
      logged: true,
      shouldFocusMode,
      shouldTakeBreak,
      focusMode,
    })
  } catch (error) {
    console.error('Activity tracking error:', error)
    return Response.json(
      { error: 'Failed to track activity' },
      { status: 500 }
    )
  }
}
