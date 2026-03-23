import { generateText } from 'ai'

export async function POST(req: Request) {
  try {
    const { assignments, currentMood, availableHours } = await req.json()

    const assignmentsList = assignments
      .map(
        (a: any) =>
          `- ${a.title} (${a.priority} priority, due ${a.dueDate}, estimated ${a.estimatedHours}h)`
      )
      .join('\n')

    const prompt = `Create an optimized study schedule for a college student.
Current mood: ${currentMood}
Available hours today: ${availableHours}

Assignments to complete:
${assignmentsList}

Generate a time-blocked schedule that:
1. Prioritizes urgent assignments
2. Includes strategic 15-min breaks every 45 min
3. Accounts for the student's mood (be more flexible if stressed)
4. Includes focus mode times (deep work blocks)
5. Recommends break activities based on mood

Format as JSON with array of timeBlocks: [{ time, task, duration, focusMode, breakActivity }]`

    const result = await generateText({
      model: 'anthropic/claude-opus-4.6',
      prompt,
      system:
        'You are an expert academic coach creating personalized study schedules. Always respond with valid JSON only. Prioritize student wellbeing alongside productivity.',
    })

    try {
      const schedule = JSON.parse(result.text)
      return Response.json({ schedule })
    } catch {
      return Response.json({
        schedule: {
          timeBlocks: [],
          rawSchedule: result.text,
        },
      })
    }
  } catch (error) {
    console.error('Schedule generation error:', error)
    return Response.json(
      { error: 'Failed to generate schedule' },
      { status: 500 }
    )
  }
}
