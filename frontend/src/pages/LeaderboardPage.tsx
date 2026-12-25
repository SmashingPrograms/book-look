
// frontend/src/pages/LeaderboardPage.tsx
import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Trophy, Medal, Star, TrendingUp, User } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { useAuthStore } from '@/stores/useAuthStore'
import { useWebSocketStore } from '@/stores/useWebSocketStore'
import { leaderboardService } from '@/services/leaderboard'
import { formatters } from '@/utils/formatters'
import type { LeaderboardEntry, PersonalStats } from '@/types/leaderboard'

export const LeaderboardPage: React.FC = () => {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])
  const [personalStats, setPersonalStats] = useState<PersonalStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [selectedTab, setSelectedTab] = useState<'global' | 'personal'>('global')
  
  const { user, isAuthenticated } = useAuthStore()
  const { liveLeaderboard, connectToLeaderboard } = useWebSocketStore()

  useEffect(() => {
    loadLeaderboard()
    if (isAuthenticated) {
      loadPersonalStats()
    }
    
    // Connect to live updates
    connectToLeaderboard()
    return () => useWebSocketStore.getState().disconnect()
  }, [isAuthenticated])

  // Update with live data when available
  useEffect(() => {
    if (liveLeaderboard.length > 0) {
      setLeaderboard(liveLeaderboard)
    }
  }, [liveLeaderboard])

  const loadLeaderboard = async () => {
    try {
      const data = await leaderboardService.getLeaderboard(50)
      setLeaderboard(data)
    } catch (error) {
      console.error('Failed to load leaderboard:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const loadPersonalStats = async () => {
    try {
      const stats = await leaderboardService.getPersonalStats()
      setPersonalStats(stats)
    } catch (error) {
      console.error('Failed to load personal stats:', error)
    }
  }

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Trophy className="w-6 h-6 text-gold-600" />
    if (rank === 2) return <Medal className="w-6 h-6 text-gray-500" />
    if (rank === 3) return <Medal className="w-6 h-6 text-amber-600" />
    return <span className="w-6 h-6 flex items-center justify-center text-sm font-bold text-ink-600">{rank}</span>
  }

  const getRankColor = (rank: number) => {
    if (rank === 1) return 'bg-gold-50 border-gold-200'
    if (rank === 2) return 'bg-gray-50 border-gray-200'
    if (rank === 3) return 'bg-amber-50 border-amber-200'
    return 'bg-white border-parchment-200'
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-parchment-50 to-white py-8">
        <div className="max-w-4xl mx-auto px-4">
          <LoadingSpinner size="lg" message="Loading leaderboard..." className="py-20" />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-parchment-50 to-white py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-heading font-bold text-ink-900 mb-4">
            Leaderboard
          </h1>
          <p className="text-lg text-ink-600">
            See how you rank among Book-Look's finest word masters
          </p>
        </motion.div>

        {/* Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex justify-center mb-8"
        >
          <div className="bg-white rounded-lg p-1 border border-parchment-200">
            <button
              onClick={() => setSelectedTab('global')}
              className={`px-6 py-2 rounded-md font-medium transition-all ${
                selectedTab === 'global'
                  ? 'bg-burgundy-600 text-white shadow-sm'
                  : 'text-ink-600 hover:text-ink-900'
              }`}
            >
              Global Rankings
            </button>
            {isAuthenticated && (
              <button
                onClick={() => setSelectedTab('personal')}
                className={`px-6 py-2 rounded-md font-medium transition-all ${
                  selectedTab === 'personal'
                    ? 'bg-burgundy-600 text-white shadow-sm'
                    : 'text-ink-600 hover:text-ink-900'
                }`}
              >
                Your Stats
              </button>
            )}
          </div>
        </motion.div>

        {/* Content */}
        {selectedTab === 'global' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-4"
          >
            {leaderboard.map((entry, index) => (
              <motion.div
                key={entry.username}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className={`border-2 ${getRankColor(entry.rank)} ${
                  entry.username === user?.username ? 'ring-2 ring-burgundy-500' : ''
                }`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      {getRankIcon(entry.rank)}
                      <div>
                        <div className="flex items-center space-x-2">
                          <h3 className="text-lg font-semibold text-ink-900">
                            {entry.username}
                          </h3>
                          {entry.username === user?.username && (
                            <Badge variant="primary" size="sm">You</Badge>
                          )}
                        </div>
                        <p className="text-sm text-ink-600">
                          {entry.games_played} games played • {formatters.points(entry.average_score)} avg
                        </p>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <p className="text-2xl font-bold text-burgundy-600">
                        {formatters.points(entry.total_points)}
                      </p>
                      <p className="text-sm text-ink-500">points</p>
                    </div>
                  </div>
                  
                  {entry.current_streak > 0 && (
                    <div className="mt-3 pt-3 border-t border-parchment-200">
                      <div className="flex items-center space-x-2 text-sm">
                        <Star className="w-4 h-4 text-yellow-500" />
                        <span className="text-ink-600">
                          {entry.current_streak} game winning streak
                        </span>
                      </div>
                    </div>
                  )}
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}

        {selectedTab === 'personal' && personalStats && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-6"
          >
            {/* Personal Overview */}
            <Card padding="lg">
              <div className="text-center mb-6">
                <div className="inline-flex p-4 bg-burgundy-100 rounded-full mb-4">
                  <User className="w-8 h-8 text-burgundy-600" />
                </div>
                <h2 className="text-2xl font-heading font-bold text-ink-900 mb-2">
                  Your Performance
                </h2>
                <p className="text-ink-600">
                  You're in the top {Math.round((100 - personalStats.percentile) * 10) / 10}% of players!
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="text-center p-4 bg-parchment-50 rounded-lg">
                  <div className="text-2xl font-bold text-burgundy-600 mb-1">
                    #{personalStats.rank}
                  </div>
                  <div className="text-sm text-ink-600">Global Rank</div>
                </div>
                
                <div className="text-center p-4 bg-parchment-50 rounded-lg">
                  <div className="text-2xl font-bold text-burgundy-600 mb-1">
                    {formatters.points(personalStats.total_points)}
                  </div>
                  <div className="text-sm text-ink-600">Total Points</div>
                </div>
                
                <div className="text-center p-4 bg-parchment-50 rounded-lg">
                  <div className="text-2xl font-bold text-burgundy-600 mb-1">
                    {personalStats.games_played}
                  </div>
                  <div className="text-sm text-ink-600">Games Played</div>
                </div>
                
                <div className="text-center p-4 bg-parchment-50 rounded-lg">
                  <div className="text-2xl font-bold text-burgundy-600 mb-1">
                    {formatters.points(personalStats.average_score)}
                  </div>
                  <div className="text-sm text-ink-600">Average Score</div>
                </div>
              </div>
            </Card>

            {/* Progress Card */}
            <Card>
              <div className="flex items-center space-x-4 mb-4">
                <TrendingUp className="w-6 h-6 text-green-600" />
                <h3 className="text-lg font-semibold text-ink-900">
                  Your Progress
                </h3>
              </div>
              
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-ink-600">Percentile Ranking</span>
                    <span className="font-medium text-ink-900">
                      {Math.round(personalStats.percentile)}th percentile
                    </span>
                  </div>
                  <div className="w-full bg-parchment-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-burgundy-500 to-burgundy-600 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${personalStats.percentile}%` }}
                    />
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        )}

        {!isAuthenticated && selectedTab === 'personal' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="text-center py-12">
              <User className="w-16 h-16 text-ink-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-ink-900 mb-2">
                Sign In to View Your Stats
              </h3>
              <p className="text-ink-600">
                Create an account to track your progress and compete on the leaderboard
              </p>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  )
}