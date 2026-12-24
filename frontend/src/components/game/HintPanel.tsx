// frontend/src/components/game/HintPanel.tsx
import React from 'react'
import { motion } from 'framer-motion'
import { X, Brain, Hash, BookOpen, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { HINT_TYPES } from '@/utils/constants'

interface HintPanelProps {
  isOpen: boolean
  onClose: () => void
  onHintRequest: (hintType: string) => void
  wordPosition: number
  currentScore: number
}

export const HintPanel: React.FC<HintPanelProps> = ({
  isOpen,
  onClose,
  onHintRequest,
  wordPosition,
  currentScore,
}) => {
  const handleHintClick = (hintType: string, cost: number) => {
    if (currentScore >= cost) {
      onHintRequest(hintType)
    }
  }

  const hintOptions = [
    {
      type: 'grammar',
      icon: <Hash className="w-5 h-5" />,
      ...HINT_TYPES.grammar,
    },
    {
      type: 'pattern',
      icon: <Brain className="w-5 h-5" />,
      ...HINT_TYPES.pattern,
    },
    {
      type: 'context',
      icon: <BookOpen className="w-5 h-5" />,
      ...HINT_TYPES.context,
    },
    {
      type: 'ai_definition',
      icon: <Sparkles className="w-5 h-5" />,
      ...HINT_TYPES.ai_definition,
    },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="fixed bottom-4 left-1/2 transform -translate-x-1/2 z-50"
    >
      <Card className="w-96 bg-white border-2 border-burgundy-200 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-heading font-semibold text-ink-900">
            Hints for Word #{wordPosition + 1}
          </h3>
          <button
            onClick={onClose}
            className="text-ink-400 hover:text-ink-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3">
          {hintOptions.map((hint) => {
            const canAfford = currentScore >= hint.cost
            
            return (
              <motion.button
                key={hint.type}
                whileHover={canAfford ? { scale: 1.02 } : {}}
                whileTap={canAfford ? { scale: 0.98 } : {}}
                onClick={() => handleHintClick(hint.type, hint.cost)}
                disabled={!canAfford}
                className={`w-full p-4 rounded-lg border-2 text-left transition-all duration-200 ${
                  canAfford
                    ? 'border-parchment-200 hover:border-burgundy-300 hover:bg-burgundy-50 cursor-pointer'
                    : 'border-gray-200 bg-gray-50 cursor-not-allowed opacity-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg ${canAfford ? 'bg-burgundy-100 text-burgundy-600' : 'bg-gray-100 text-gray-400'}`}>
                      {hint.icon}
                    </div>
                    <div>
                      <h4 className="font-medium text-ink-900">{hint.label}</h4>
                      <p className="text-sm text-ink-600">{hint.description}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-burgundy-600">
                      -{hint.cost}
                    </p>
                    <p className="text-xs text-ink-500">points</p>
                  </div>
                </div>
              </motion.button>
            )
          })}
        </div>

        <div className="mt-4 p-3 bg-parchment-50 rounded-lg">
          <p className="text-sm text-ink-600">
            Current Score: <span className="font-semibold">{currentScore}</span> points
          </p>
        </div>
      </Card>
    </motion.div>
  )
}