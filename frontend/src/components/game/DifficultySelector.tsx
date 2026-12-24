// frontend/src/components/game/DifficultySelector.tsx
import React from 'react'
import { motion } from 'framer-motion'
import { Zap, Brain, Flame } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { DIFFICULTY_LABELS } from '@/utils/constants'

interface DifficultySelectorProps {
  onSelect: (difficulty: number) => void
  selectedDifficulty?: number
}

export const DifficultySelector: React.FC<DifficultySelectorProps> = ({
  onSelect,
  selectedDifficulty,
}) => {
  const difficultyGroups = [
    {
      name: 'Beginner',
      icon: <Zap className="w-6 h-6" />,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      levels: [1, 2, 3],
      description: 'Perfect for getting started',
    },
    {
      name: 'Intermediate',
      icon: <Brain className="w-6 h-6" />,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      levels: [4, 5, 6],
      description: 'Challenge your vocabulary',
    },
    {
      name: 'Advanced',
      icon: <Flame className="w-6 h-6" />,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200',
      levels: [7, 8, 9],
      description: 'For literary masters',
    },
  ]

  return (
    <div className="max-w-4xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <h2 className="text-3xl font-heading font-bold text-ink-900 mb-4">
          Choose Your Challenge
        </h2>
        <p className="text-lg text-ink-600">
          Select a difficulty level to begin your literary adventure
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {difficultyGroups.map((group, groupIndex) => (
          <motion.div
            key={group.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: groupIndex * 0.1 }}
          >
            <Card hover className={`${group.bgColor} ${group.borderColor} border-2`}>
              <div className="text-center mb-6">
                <div className={`inline-flex p-3 rounded-full ${group.bgColor} ${group.color} mb-3`}>
                  {group.icon}
                </div>
                <h3 className="text-xl font-heading font-bold text-ink-900 mb-2">
                  {group.name}
                </h3>
                <p className="text-sm text-ink-600">{group.description}</p>
              </div>

              <div className="space-y-2">
                {group.levels.map((level) => (
                  <Button
                    key={level}
                    onClick={() => onSelect(level)}
                    variant={selectedDifficulty === level ? 'primary' : 'outline'}
                    className="w-full justify-between"
                  >
                    <span>Level {level}</span>
                    <span className="text-sm opacity-75">
                      {DIFFICULTY_LABELS[level as keyof typeof DIFFICULTY_LABELS]}
                    </span>
                  </Button>
                ))}
              </div>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  )
}