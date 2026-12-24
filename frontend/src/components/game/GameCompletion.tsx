
// frontend/src/components/game/GameCompletion.tsx
import React from 'react'
import { motion } from 'framer-motion'
import { Trophy, Star, RefreshCw, Home } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useGameStore } from '@/stores/useGameStore'
import { useAuthStore } from '@/stores/useAuthStore'
import { formatters } from '@/utils/formatters'

interface GameCompletionProps {
  onPlayAgain: () => void
  onGoHome?: () => void
}

export const GameCompletion: React.FC<GameCompletionProps> = ({
  onPlayAgain,
  onGoHome,
}) => {
  const { currentGame, score, hintsUsed } = useGameStore()
  const { user } = useAuthStore()

  const accuracy = currentGame 
    ? Math.round((score / (currentGame.total_blanks * 10)) * 100)
    : 0

  const getPerformanceMessage = () => {
    if (accuracy >= 90) return "Outstanding performance! 🌟"
    if (accuracy >= 75) return "Excellent work! 📚"
    if (accuracy >= 60) return "Good job! 💪"
    if (accuracy >= 40) return "Nice effort! 📖"
    return "Keep practicing! 📝"
  }

  const getScoreColor = () => {
    if (accuracy >= 90) return "text-green-600"
    if (accuracy >= 75) return "text-blue-600"
    if (accuracy >= 60) return "text-yellow-600"
    return "text-red-600"
  }

  return (
    <div className="max-w-2xl mx-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <Card padding="lg" className="text-center">
          {/* Trophy Animation */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 300 }}
            className="flex justify-center mb-6"
          >
            <div className="p-6 bg-gold-100 rounded-full">
              <Trophy className="w-16 h-16 text-gold-600" />
            </div>
          </motion.div>

          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-3xl font-heading font-bold text-ink-900 mb-2"
          >
            Game Complete!
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-lg text-ink-600 mb-8"
          >
            {getPerformanceMessage()}
          </motion.p>

          {/* Stats Grid */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
          >
            {/* Final Score */}
            <div className="p-4 bg-parchment-50 rounded-lg">
              <div className="flex items-center justify-center space-x-2 mb-2">
                <Star className="w-5 h-5 text-gold-600" />
                <h3 className="font-semibold text-ink-800">Final Score</h3>
              </div>
              <p className={`text-2xl font-bold ${getScoreColor()}`}>
                {formatters.points(score)}
              </p>
            </div>

            {/* Accuracy */}
            <div className="p-4 bg-parchment-50 rounded-lg">
              <div className="flex items-center justify-center space-x-2 mb-2">
                <Trophy className="w-5 h-5 text-burgundy-600" />
                <h3 className="font-semibold text-ink-800">Accuracy</h3>
              </div>
              <p className={`text-2xl font-bold ${getScoreColor()}`}>
                {accuracy}%
              </p>
            </div>

            {/* Hints Used */}
            <div className="p-4 bg-parchment-50 rounded-lg">
              <div className="flex items-center justify-center space-x-2 mb-2">
                <Star className="w-5 h-5 text-blue-600" />
                <h3 className="font-semibold text-ink-800">Hints Used</h3>
              </div>
              <p className="text-2xl font-bold text-ink-800">{hintsUsed}</p>
            </div>
          </motion.div>

          {/* Book Info */}
          {currentGame && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="p-4 bg-burgundy-50 rounded-lg mb-8"
            >
              <h4 className="font-semibold text-burgundy-800 mb-1">
                You completed:
              </h4>
              <p className="text-burgundy-700">
                <span className="font-medium">{currentGame.book_title}</span>
                {' '}by {currentGame.book_author} ({currentGame.book_year})
              </p>
            </motion.div>
          )}

          {/* User Progress */}
          {user && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="p-4 bg-green-50 rounded-lg mb-8"
            >
              <h4 className="font-semibold text-green-800 mb-2">
                Your Progress
              </h4>
              <div className="flex justify-center space-x-8 text-sm">
                <div>
                  <p className="text-green-600">Total Points</p>
                  <p className="font-bold text-green-800">
                    {formatters.points(user.total_points)}
                  </p>
                </div>
                <div>
                  <p className="text-green-600">Games Played</p>
                  <p className="font-bold text-green-800">
                    {user.games_played}
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="flex flex-col sm:flex-row justify-center space-y-3 sm:space-y-0 sm:space-x-4"
          >
            <Button
              onClick={onPlayAgain}
              variant="primary"
              size="lg"
              icon={<RefreshCw className="w-5 h-5" />}
            >
              Play Again
            </Button>
            
            {onGoHome && (
              <Button
                onClick={onGoHome}
                variant="outline"
                size="lg"
                icon={<Home className="w-5 h-5" />}
              >
                Home
              </Button>
            )}
          </motion.div>
        </Card>
      </motion.div>
    </div>
  )
}