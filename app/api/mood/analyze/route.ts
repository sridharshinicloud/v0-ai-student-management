import { generateText } from 'ai'

export async function POST(request: Request) {
  try {
    const { journalText, userId } = await request.json()

    if (!journalText) {
      return Response.json(
        { error: 'Journal text is required' },
        { status: 400 }
      )
    }

    // Use AI to analyze mood sentiment
    const result = await generateText({
      model: 'openai/gpt-5-mini',
      system: `You are an empathetic AI assistant that analyzes student mood and emotional well-being from journal entries. 
      Analyze the provided text and respond with a JSON object containing:
      - sentiment_score: A number from -1 (very negative) to 1 (very positive)
      - energy_level: A number from 1 (exhausted) to 10 (energized)
      - mood_category: One of: happy, sad, stressed, neutral, focused
      - key_insights: Brief 1-2 sentence insights about their emotional state
      - recommendations: A brief suggestion for improving their mood or productivity
      
      Be supportive and non-judgmental.`,
      prompt: `Analyze this student's journal entry and provide emotional insights:\n\n"${journalText}"`,
    })

    // Parse the AI response
    let analysis
    try {
      analysis = JSON.parse(result.text)
    } catch {
      // Fallback analysis if JSON parsing fails
      analysis = {
        sentiment_score: 0,
        energy_level: 5,
        mood_category: 'neutral',
        key_insights: 'Thank you for sharing your thoughts.',
        recommendations: 'Consider taking a short break to recharge.',
      }
    }

    return Response.json({
      success: true,
      analysis,
    })
  } catch (error) {
    console.error('Error analyzing mood:', error)
    return Response.json(
      { error: 'Failed to analyze mood', details: String(error) },
      { status: 500 }
    )
  }
}
