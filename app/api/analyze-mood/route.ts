import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { mood, notes, userId } = await request.json()

    if (!mood || !notes || !userId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Calculate sentiment score based on mood and notes
    const moodScores: { [key: string]: number } = {
      happy: 0.8,
      focused: 0.7,
      neutral: 0,
      stressed: -0.6,
      anxious: -0.7,
      sad: -0.8,
      tired: -0.3,
    }

    // Base sentiment from mood selection
    let sentimentScore = moodScores[mood] || 0

    // Adjust based on notes sentiment (keyword analysis)
    const negativeWords = [
      'hate',
      'horrible',
      'terrible',
      'awful',
      'bad',
      'worse',
      'worst',
      'struggling',
      'overwhelmed',
      'panic',
      'scared',
      'anxious',
      'depressed',
    ]
    const positiveWords = [
      'great',
      'amazing',
      'excellent',
      'happy',
      'love',
      'good',
      'better',
      'best',
      'awesome',
      'wonderful',
      'fantastic',
    ]

    const notesLower = notes.toLowerCase()
    const negativeCount = negativeWords.filter((word) => notesLower.includes(word)).length
    const positiveCount = positiveWords.filter((word) => notesLower.includes(word)).length

    // Adjust sentiment score based on keywords
    sentimentScore += (positiveCount - negativeCount) * 0.1

    // Clamp between -1 and 1
    sentimentScore = Math.max(-1, Math.min(1, sentimentScore))

    return NextResponse.json({
      sentimentScore,
      mood,
    })
  } catch (error) {
    console.error('Error analyzing mood:', error)
    return NextResponse.json(
      { error: 'Failed to analyze mood' },
      { status: 500 }
    )
  }
}
