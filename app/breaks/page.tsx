'use client'

import { useState } from 'react'
import Link from 'next/link'

export default function BreaksPage() {
  const [activeGame, setActiveGame] = useState<string | null>(null)
  const [spotifyConnected, setSpotifyConnected] = useState(false)
  const [gameScore, setGameScore] = useState(0)

  const games = [
    {
      id: 'memory',
      name: 'Memory Match',
      description: 'Test your memory with a quick matching game',
      emoji: '🧠',
      difficulty: 'Easy',
    },
    {
      id: 'breathing',
      name: 'Breathing Guide',
      description: '2-minute guided breathing exercise',
      emoji: '🫁',
      difficulty: 'Relaxing',
    },
    {
      id: 'puzzle',
      name: 'Puzzle Rush',
      description: 'Solve quick puzzles to relax',
      emoji: '🧩',
      difficulty: 'Medium',
    },
    {
      id: 'color',
      name: 'Color Swap',
      description: 'Match colors in a calming environment',
      emoji: '🎨',
      difficulty: 'Easy',
    },
    {
      id: 'meditation',
      name: 'Meditation',
      description: '5-minute guided meditation',
      emoji: '🧘',
      difficulty: 'Relaxing',
    },
    {
      id: 'stretch',
      name: 'Stretch Guide',
      description: 'Quick stretching routine',
      emoji: '💪',
      difficulty: 'Easy',
    },
  ]

  const activities = [
    { name: 'Walk Around', emoji: '🚶', duration: '10 min' },
    { name: 'Hydrate', emoji: '💧', duration: '2 min' },
    { name: 'Deep Breaths', emoji: '🫁', duration: '3 min' },
    { name: 'Sunlight', emoji: '☀️', duration: '5 min' },
    { name: 'Snack Break', emoji: '🍎', duration: '10 min' },
    { name: 'Social Time', emoji: '👥', duration: '15 min' },
  ]

  const playlists = [
    { name: 'Focus Flow', mood: 'Focus', songs: 45 },
    { name: 'Deep Work', mood: 'Productive', songs: 52 },
    { name: 'Chill Vibes', mood: 'Relaxation', songs: 38 },
    { name: 'Study Session', mood: 'Concentration', songs: 61 },
    { name: 'Lo-Fi Hip Hop', mood: 'Calm', songs: 200 },
    { name: 'Ambient', mood: 'Zen', songs: 88 },
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur border-b border-border">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/dashboard" className="text-2xl font-bold text-primary">
            Calm Guide
          </Link>
          <div className="flex items-center gap-4">
            <Link
              href="/dashboard"
              className="text-sm text-muted hover:text-foreground"
            >
              Dashboard
            </Link>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Break Time Activities
          </h1>
          <p className="text-muted">
            Take care of your mental health with games, music, and wellness activities
          </p>
        </div>

        {/* Active Game Display */}
        {activeGame && (
          <div className="bg-gradient-to-br from-accent/20 to-primary/20 rounded-xl border border-accent/20 p-8 mb-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-foreground">
                {games.find((g) => g.id === activeGame)?.name}
              </h2>
              <button
                onClick={() => setActiveGame(null)}
                className="text-destructive hover:bg-destructive/10 p-2 rounded transition-colors"
              >
                Close
              </button>
            </div>

            {/* Game Container */}
            <div className="bg-white rounded-lg p-8 aspect-video flex items-center justify-center mb-6 border border-accent/10">
              <div className="text-center">
                <p className="text-6xl mb-4">
                  {games.find((g) => g.id === activeGame)?.emoji}
                </p>
                <p className="text-muted text-lg">
                  {games.find((g) => g.id === activeGame)?.description}
                </p>
                {activeGame === 'memory' && (
                  <div className="mt-6 grid grid-cols-4 gap-2">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((card) => (
                      <button
                        key={card}
                        className="aspect-square bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors font-bold text-xl"
                      >
                        ?
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {gameScore > 0 && (
              <div className="text-center p-4 bg-success/10 rounded-lg border border-success/20">
                <p className="text-sm text-muted">Score</p>
                <p className="text-3xl font-bold text-success">{gameScore}</p>
              </div>
            )}
          </div>
        )}

        {/* Games Section */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-foreground mb-6">Wellness Games</h2>
          <div className="grid md:grid-cols-3 gap-4">
            {games.map((game) => (
              <button
                key={game.id}
                onClick={() => setActiveGame(game.id)}
                className="bg-white rounded-lg border border-border p-6 hover:shadow-lg transition-shadow text-left hover:border-primary"
              >
                <div className="text-4xl mb-3">{game.emoji}</div>
                <h3 className="font-semibold text-foreground mb-1">
                  {game.name}
                </h3>
                <p className="text-sm text-muted mb-3">{game.description}</p>
                <div className="flex items-center justify-between">
                  <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                    {game.difficulty}
                  </span>
                  <span className="text-primary font-semibold">Play →</span>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Activities Section */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-foreground mb-6">
            Quick Activities
          </h2>
          <div className="grid md:grid-cols-3 gap-4">
            {activities.map((activity) => (
              <button
                key={activity.name}
                className="bg-white rounded-lg border border-border p-6 hover:shadow-md transition-shadow text-center hover:border-accent"
              >
                <div className="text-5xl mb-3">{activity.emoji}</div>
                <h3 className="font-semibold text-foreground mb-1">
                  {activity.name}
                </h3>
                <p className="text-sm text-muted">{activity.duration}</p>
              </button>
            ))}
          </div>
        </section>

        {/* Spotify Section */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-foreground mb-6">
            Spotify Integration
          </h2>
          {!spotifyConnected ? (
            <div className="bg-green-50 rounded-xl border border-green-200 p-8">
              <div className="flex items-start gap-6">
                <div className="text-5xl">🎵</div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-foreground mb-2">
                    Connect Your Spotify Account
                  </h3>
                  <p className="text-muted mb-4">
                    Play your favorite playlists during work sessions and breaks.
                    Choose from focus playlists for deep work or chill music for
                    recovery.
                  </p>
                  <button
                    onClick={() => setSpotifyConnected(true)}
                    className="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-semibold"
                  >
                    Connect Spotify
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-border p-8">
              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <div>
                  <h3 className="font-semibold text-foreground mb-4">
                    Work Playlists
                  </h3>
                  <div className="space-y-2">
                    {playlists.slice(0, 3).map((playlist) => (
                      <div
                        key={playlist.name}
                        className="p-3 bg-accent/5 rounded-lg border border-accent/20 hover:border-accent/50 cursor-pointer transition-colors"
                      >
                        <p className="font-semibold text-foreground">
                          {playlist.name}
                        </p>
                        <p className="text-sm text-muted">
                          {playlist.songs} songs • {playlist.mood}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-foreground mb-4">
                    Break Playlists
                  </h3>
                  <div className="space-y-2">
                    {playlists.slice(3).map((playlist) => (
                      <div
                        key={playlist.name}
                        className="p-3 bg-primary/5 rounded-lg border border-primary/20 hover:border-primary/50 cursor-pointer transition-colors"
                      >
                        <p className="font-semibold text-foreground">
                          {playlist.name}
                        </p>
                        <p className="text-sm text-muted">
                          {playlist.songs} songs • {playlist.mood}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <button
                onClick={() => setSpotifyConnected(false)}
                className="text-sm text-destructive hover:text-red-700"
              >
                Disconnect Spotify
              </button>
            </div>
          )}
        </section>

        {/* Wellness Tips */}
        <section className="bg-gradient-to-r from-accent/10 to-primary/10 rounded-lg p-6 border border-accent/20">
          <h3 className="font-semibold text-foreground mb-3">Tips for Healthy Breaks</h3>
          <ul className="text-sm text-muted space-y-2">
            <li>✓ Take a break every 45 minutes of focused work</li>
            <li>✓ Step away from your screen for at least 10 minutes</li>
            <li>✓ Stretch or walk to get blood flowing</li>
            <li>✓ Stay hydrated throughout the day</li>
            <li>✓ Use games and music to genuinely relax, not distract</li>
          </ul>
        </section>
      </main>
    </div>
  )
}
