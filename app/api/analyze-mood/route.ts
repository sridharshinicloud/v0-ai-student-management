import { generateText } from 'ai'

export async function POST(req: Request) {
  try {
    const { moodText, quickMood } = await req.json()

    let analysisPrompt = ''
    if (moodText) {
      analysisPrompt = `Analyze the following student's journal entry or mood description and determine:
1. Overall mood (positive/neutral/negative)
2. Stress level (low/medium/high)
3. Mental health indicators (focusing/anxious/overwhelmed/relaxed/motivated)
4. Recommended action (take a break/keep going/switch tasks)

Journal entry: "${moodText}"

Respond in JSON format with fields: mood, stressLevel, indicators (array), recommendedAction, briefAnalysis`
    } else if (quickMood) {
      analysisPrompt = `Given this quick mood selection: ${quickMood}
Provide analysis in JSON format with fields: mood, stressLevel, indicators (array), recommendedAction, briefAnalysis`
    }

    const result = await generateText({
      model: 'anthropic/claude-opus-4.6',
      prompt: analysisPrompt,
      system:
        'You are an empathetic AI assistant helping college students track and improve their mental health. Always respond with valid JSON only, no additional text. Be supportive and non-judgmental.',
    })

    try {
      const analysis = JSON.parse(result.text)
      return Response.json({ analysis })
    } catch {
      return Response.json({
        analysis: {
          mood: quickMood || 'neutral',
          stressLevel: 'medium',
          indicators: ['needs-assessment'],
          recommendedAction: 'take-a-break',
          briefAnalysis: result.text,
        },
      })
    }
  } catch (error) {
    console.error('Mood analysis error:', error)
    return Response.json(
      { error: 'Failed to analyze mood' },
      { status: 500 }
    )
  }
}
