# Calm Guide - AI-Powered Student Wellness Platform

An intelligent platform designed to help college students manage their time, assignments, and mental health effectively through AI-powered analysis and personalized recommendations.

## Features

### 1. **Assignment Management**
- Create and track assignments with priority levels
- AI-powered due date reminders
- Time estimation and prioritization
- Visual status tracking

### 2. **Mood & Mental Health Tracking**
- Hybrid mood tracking: Quick emoji selections + detailed journaling
- AI sentiment analysis powered by Claude
- Stress level assessment
- Mood-based break recommendations
- Historical mood trends

### 3. **Focus Mode**
- Website and app blocking for distraction-free work
- Customizable focus session durations (15, 25, 45, 90 minutes)
- Activity tracking with focus time analytics
- Strategic break reminders based on focus patterns

### 4. **AI-Powered Schedule Generation**
- Creates personalized daily schedules based on:
  - Current mood and stress level
  - Available study hours
  - Assignment priorities and due dates
  - Optimal work/break intervals
- Suggests break activities aligned with mood
- Adapts timing for student wellbeing

### 5. **Break Activities**
- **Wellness Games**: Memory match, breathing guides, puzzles, meditation
- **Quick Activities**: Walks, hydration, stretching, sunlight
- **Spotify Integration**: Custom playlists for focus and relaxation
- Mood-aware activity recommendations

### 6. **Dashboard**
- Real-time overview of mood, assignments, and focus stats
- Quick access to all platform features
- Daily insights and recommendations

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: Tailwind CSS v4, shadcn/ui components
- **Database**: Supabase (PostgreSQL)
- **AI**: Vercel AI SDK 6 with Claude API
- **Authentication**: Supabase Auth
- **APIs**: Spotify API (optional)

## Getting Started

### Prerequisites
- Node.js 18+
- Supabase account
- Claude API key (via Vercel AI Gateway)
- Spotify API credentials (optional)

### Environment Setup

1. **Clone and install dependencies:**
```bash
git clone <repository>
cd calm-guide
npm install
```

2. **Configure environment variables** (`.env.local`):
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

3. **AI Gateway Configuration:**
The system uses the Vercel AI Gateway by default. No additional API keys needed for Claude (uses gateway).

4. **Database Setup:**
```bash
# Run migration to create tables
npm run db:setup
```

### Running Locally

```bash
npm run dev
```

Visit `http://localhost:3000` to access the application.

## Project Structure

```
/app
  /api                    # API routes for AI analysis
    /analyze-mood        # Claude-powered mood analysis
    /generate-schedule   # Schedule generation with Claude
    /track-activity      # Activity logging
    /auth                # Authentication endpoints
  /auth                  # Authentication pages
  /dashboard             # Main dashboard
  /assignments           # Assignment management
  /mood                  # Mood tracking & journaling
  /focus                 # Focus mode with blocking
  /schedule              # Schedule viewer & generator
  /breaks                # Break activities & games
  /page.tsx              # Landing page
  /layout.tsx            # Root layout
  /globals.css           # Global styles with design tokens

/lib
  /supabase.ts          # Supabase client setup

/scripts
  /create-tables.sql    # Database schema
```

## Key Components

### Mood Analysis
The system uses Claude via Vercel AI Gateway to analyze mood entries:
- Accepts both quick mood selections and journal text
- Returns structured analysis with:
  - Overall mood classification
  - Stress level (low/medium/high)
  - Mental health indicators
  - Recommended actions
  - Personalized brief analysis

### Schedule Generation
AI-powered schedule creation considering:
- Student's current mood (adjusts flexibility)
- Available hours in the day
- Assignment deadlines and priorities
- Optimal work/break intervals (45min focus, 15min break)
- Break activity suggestions

### Activity Tracking
Logs student activities including:
- Active apps and websites
- Focus session duration
- Break patterns
- Productivity metrics

## Database Schema

### Users
- Tracks student profiles and authentication

### Assignments
- Assignment details, priorities, due dates
- Estimated hours and completion status

### Mood Entries
- Mood selections, journal text
- AI analysis results with stress levels

### Activity Logs
- App/website usage during focus sessions
- Timestamps and focus mode status

### Focus Sessions
- Session duration, focused task
- Blocked apps/websites

### Study Schedules
- AI-generated schedules with time blocks
- Break activity recommendations

## AI Features

### Claude Integration
- **Model**: `anthropic/claude-opus-4.6`
- **Capabilities**:
  - Sentiment analysis for mood entries
  - Schedule optimization
  - Personalized recommendations
  - Academic support suggestions

### Vercel AI Gateway
- Provides seamless Claude access
- No separate API key management needed
- Automatic retry logic and error handling

## Mental Health Considerations

Calm Guide is designed with student wellness in mind:
- Non-judgmental mood tracking
- Supportive, encouraging language
- Regular break reminders to prevent burnout
- Stress-aware scheduling adjustments
- Integration of relaxation and wellness activities

## Future Enhancements

- Real Spotify integration with OAuth
- Advanced activity monitoring with browser extension
- Predictive stress detection
- Peer study sessions and group scheduling
- Mobile app version
- Wearable device integration
- Advanced analytics dashboard

## Contributing

Contributions are welcome! Please ensure:
- Code follows the existing patterns
- AI prompts are tested for accuracy
- UI changes maintain accessibility standards
- Database migrations are properly versioned

## License

This project is built for hackathons and educational purposes.

## Support

For issues or questions:
1. Check the [Calm Guide Documentation](https://calm-guide.dev/docs)
2. Open an issue on GitHub
3. Contact the development team

## Deployment

### Vercel Deployment
```bash
npm run build
vercel deploy
```

The platform is optimized for Vercel deployment with:
- Automatic API route serverless functions
- Supabase integration ready
- Environment variable configuration
- Edge function support for future enhancements

---

**Built with care for student wellbeing and academic success** 💙
