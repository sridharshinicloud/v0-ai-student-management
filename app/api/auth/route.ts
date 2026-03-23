import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export async function POST(req: Request) {
  try {
    const { email, password, action } = await req.json()

    if (action === 'signup') {
      const { data, error } = await supabase.auth.signUpWithPassword({
        email,
        password,
      })
      if (error) throw error
      return Response.json({ user: data.user }, { status: 201 })
    }

    if (action === 'signin') {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      if (error) throw error
      return Response.json({ user: data.user, session: data.session })
    }

    return Response.json({ error: 'Invalid action' }, { status: 400 })
  } catch (error) {
    console.error('Auth error:', error)
    return Response.json(
      { error: error instanceof Error ? error.message : 'Auth failed' },
      { status: 400 }
    )
  }
}
