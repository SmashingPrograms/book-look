
// frontend/src/components/game/GameHeader.tsx
import React from 'react'
import { motion } from 'framer-motion'
import { Book, Trophy, Lightbulb, Target } from 'lucide-react'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { Badge } from '@/components/ui/Badge'
import type { GameRound } from '@/types/game'
import { formatters } from '@/utils/formatters'
import { DIFFICULTY_LABELS } from '@/utils/constants'

interface GameHeaderProps {
  game: GameRound
  score: number
  hintsUsed: number
  correctAnswers: number
  totalBlanks: number
}

export const GameHeader: React.FC<GameHeaderProps> = ({
  game,
  score,
  hintsUsed,
  correctAnswers,
  totalBlanks,
}) => {
  const progressPercentage = (correctAnswers / totalBlanks) * 100

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl border border-parchment-200 shadow-page p-6"
    >
      {/* Book Info */}
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-burgundy-100 rounded-lg">
            <Book className="w-6 h-6 text-burgundy-600" />
          </div>
          <div>
            <h1 className="text-xl font-heading font-bold text-ink-900">
              {game.book_title}
            </h1>
            <p className="text-ink-600">
              by {game.book_author} ({game.book_year})
            </p>
          </div>
        </div>
        
        <Badge variant="primary" size="md">
          {DIFFICULTY_LABELS[game.difficulty as keyof typeof DIFFICULTY_LABELS]}
        </Badge>
      </div>

      {/* Progress and Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Progress */}
        <div className="md:col-span-2">
          <ProgressBar
            value={correctAnswers}
            max={totalBlanks}
            label="Progress"
            showPercentage
            color="primary"
          />
        </div>

        {/* Score */}
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-gold-100 rounded-lg">
            <Trophy className="w-5 h-5 text-gold-600" />
          </div>
          <div>
            <p className="text-sm text-ink-600">Score</p>
            <p className="text-lg font-bold text-ink-900">
              {formatters.points(score)}
            </p>
          </div>
        </div>

        {/* Hints Used */}
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <Lightbulb className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <p className="text-sm text-ink-600">Hints</p>
            <p className="text-lg font-bold text-ink-900">{hintsUsed}</p>
          </div>
        </div>
      </div>
    </motion.div>
  )
}