# Calm Guide - AI-Powered Student Management System

A comprehensive platform built for college students to manage their time, assignments, and mental health effectively through AI-powered insights and smart features.

## 🎯 Features

### 1. **Assignment Management**
- Create, track, and manage assignments with due dates
- Priority-based organization (High/Medium/Low)
- Due date reminders and completion tracking
- Quick overview of pending vs completed assignments

### 2. **Mood & Mental Health Tracking**
- Daily mood check-ins with quick emoji buttons (😊😐😰😢🎯)
- Optional journaling for deeper emotional reflection
- AI-powered sentiment analysis using Vercel AI SDK
- Mood trend visualization over time
- Automated break recommendations based on mood patterns

### 3. **Activity Tracking & Focus Mode**
- Start/stop focus sessions with real-time timer
- Track total focus time per day
- Custom website/app blocking list
- Session history and productivity stats
- Distraction detection

### 4. **Smart Schedule Generation**
- AI-generated daily schedules based on assignments and deadlines
- Automatic break scheduling (every 90 minutes)
- Mood-aware break time suggestions
- Regenerate schedules based on latest data

### 5. **Break Activities & Wellness**
- Multiple break options: walks, stretches, breathing exercises, meditation, music, snacks
- Duration tracking for each activity
- Benefits visualization for each break type

## 🛠️ Tech Stack

- **Frontend**: Next.js 15 (App Router), React 19, Tailwind CSS v4
- **UI Components**: shadcn/ui
- **Backend**: Next.js API Routes
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **AI Integration**: Vercel AI SDK 6 (Claude/GPT for sentiment analysis)
- **Charts**: Recharts for data visualization

## 📋 Database Schema

### Tables
- **users**: User profiles with Spotify integration support
- **assignments**: Course assignments with priorities and deadlines
- **mood_entries**: Daily mood check-ins with sentiment analysis
- **activity_logs**: User activity and focus tracking
- **focus_sessions**: Focus mode sessions with duration tracking
- **break_sessions**: Break activities with mood improvement tracking
- **schedules**: AI-generated study schedules

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- Supabase account with project created
- Environment variables configured

### Installation

```bash
# Install dependencies
pnpm install

# Configure environment variables
# Create .env.local and add:
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# Run database migrations
# Execute scripts/create-tables.sql in Supabase

# Start development server
pnpm dev
```

### Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

## 📚 Pages & Routes

- `/` - Landing page
- `/auth/login` - User login
- `/auth/signup` - User registration
- `/dashboard` - Main dashboard with quick overview
- `/assignments` - Full assignment management
- `/mood` - Detailed mood tracking with history
- `/focus` - Focus mode with site blocking
- `/schedule` - AI-generated daily schedule
- `/breaks` - Break activities and recommendations
- `/settings` - User preferences and account settings

## 🧠 AI Features

### Mood Sentiment Analysis
Analyzes journal entries using Claude to extract:
- Sentiment score (-1 to 1)
- Energy level (1-10)
- Mood category
- Personalized recommendations

### Smart Schedule Generation
Generates optimal study schedules based on:
- Pending assignments and deadlines
- User's productivity patterns
- Mood history and trends
- Available study time

## 🎨 Design Philosophy

- **Calming Aesthetic**: Soft colors and gentle transitions to reduce stress
- **Minimal Cognitive Load**: Clean interfaces focusing on essentials
- **Supportive Tone**: Non-judgmental, encouraging language
- **Mobile-First**: Responsive design for all devices
- **Accessibility**: WCAG compliant with proper contrast and semantic HTML

## 🔐 Security

- Row-Level Security (RLS) enabled on all Supabase tables
- Users can only access their own data
- Secure authentication with Supabase Auth
- Password hashing and encrypted storage

## 🌟 Key Innovations

1. **Mood-Aware Scheduling**: Schedule breaks based on mood trends
2. **Activity Detection**: Smart focus mode with distraction warnings
3. **Sentiment Analysis**: AI-powered insights from journal entries
4. **Holistic Wellness**: Combines productivity, mental health, and rest

## 📊 Analytics

Dashboard includes:
- Focus time trends
- Mood sentiment over time
- Assignment completion rates
- Break activity effectiveness
- Personalized insights and recommendations

## 🎯 Future Enhancements

- Spotify playlist integration for break time music
- Browser extension for activity monitoring
- Notifications for due dates and mood check-ins
- Study group collaboration features
- Predictive stress detection
- Personalized AI tutoring
- Export data as PDF reports

## 💡 Tips for Best Results

1. **Consistent Check-ins**: Daily mood entries improve AI recommendations
2. **Journaling**: Write journal notes for richer sentiment analysis
3. **Regenerate Schedule**: Update your schedule when assignments change
4. **Take Breaks**: Use break recommendations to maintain focus
5. **Track Focus**: Enable focus mode during study sessions for accurate data

## 📞 Support

For issues or feature requests, please create an issue in the repository.

## 📄 License

Built as a hackathon project for improving student mental health and productivity.

---

**Made with ❤️ for better student well-being**
