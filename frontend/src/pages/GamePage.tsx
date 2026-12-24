
// frontend/src/pages/GamePage.tsx
import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { DifficultySelector } from '@/components/game/DifficultySelector'
import { GameBoard } from '@/components/game/GameBoard'
import { MultiplayerLobby } from '@/components/game/MultiplayerLobby'
import { useGameStore } from '@/stores/useGameStore'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

type GameMode = 'select' | 'single' | 'multiplayer' | 'lobby'

export const GamePage: React.FC = () => {
  const [gameMode, setGameMode] = useState<GameMode>('select')
  const [selectedDifficulty, setSelectedDifficulty] = useState<number>()
  const [multiplayerRoom, setMultiplayerRoom] = useState<string>('')
  const { startGame, resetGame, currentGame } = useGameStore()
  const navigate = useNavigate()

  const handleDifficultySelect = async (difficulty: number) => {
    setSelectedDifficulty(difficulty)
    
    try {
      await startGame(difficulty)
      setGameMode('single')
    } catch (error) {
      toast.error('Failed to start game. Please try again.')
    }
  }

  const handleMultiplayerStart = () => {
    const roomId = `room-${Date.now()}`
    setMultiplayerRoom(roomId)
    setGameMode('lobby')
  }

  const handleGameComplete = () => {
    resetGame()
    setGameMode('select')
    setSelectedDifficulty(undefined)
  }

  const handleBackToHome = () => {
    resetGame()
    navigate('/')
  }

  const handleBackToSelect = () => {
    resetGame()
    setGameMode('select')
    setSelectedDifficulty(undefined)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-parchment-50 to-white py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <Button
            onClick={gameMode === 'select' ? handleBackToHome : handleBackToSelect}
            variant="ghost"
            icon={<ArrowLeft className="w-5 h-5" />}
          >
            {gameMode === 'select' ? 'Back to Home' : 'Back to Game Selection'}
          </Button>
          
          <h1 className="text-3xl font-heading font-bold text-ink-900">
            {gameMode === 'select' && 'Choose Game Mode'}
            {gameMode === 'single' && 'Single Player'}
            {gameMode === 'multiplayer' && 'Multiplayer'}
            {gameMode === 'lobby' && 'Multiplayer Lobby'}
          </h1>
          
          <div /> {/* Spacer for flex layout */}
        </motion.div>

        {/* Game Content */}
        <AnimatePresence mode="wait">
          {gameMode === 'select' && (
            <motion.div
              key="select"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-12"
            >
              {/* Game Mode Selection */}
              <div className="text-center space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto">
                  <Button
                    onClick={() => setGameMode('single')}
                    variant="outline"
                    size="lg"
                    className="h-32 flex-col space-y-3 text-lg"
                  >
                    <div className="text-3xl">📚</div>
                    <div>
                      <div className="font-semibold">Single Player</div>
                      <div className="text-sm opacity-75">Play at your own pace</div>
                    </div>
                  </Button>
                  
                  <Button
                    onClick={handleMultiplayerStart}
                    variant="outline"
                    size="lg"
                    className="h-32 flex-col space-y-3 text-lg"
                  >
                    <div className="text-3xl">🏆</div>
                    <div>
                      <div className="font-semibold">Multiplayer</div>
                      <div className="text-sm opacity-75">Race against others</div>
                    </div>
                  </Button>
                </div>
              </div>

              {gameMode === 'single' && (
                <DifficultySelector
                  onSelect={handleDifficultySelect}
                  selectedDifficulty={selectedDifficulty}
                />
              )}
            </motion.div>
          )}

          {gameMode === 'single' && currentGame && (
            <motion.div
              key="single"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <GameBoard onGameComplete={handleGameComplete} />
            </motion.div>
          )}

          {gameMode === 'single' && !currentGame && (
            <motion.div
              key="difficulty"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <DifficultySelector
                onSelect={handleDifficultySelect}
                selectedDifficulty={selectedDifficulty}
              />
            </motion.div>
          )}

          {gameMode === 'lobby' && (
            <motion.div
              key="lobby"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <MultiplayerLobby
                roomId={multiplayerRoom}
                onStartGame={() => setGameMode('multiplayer')}
                onLeave={() => setGameMode('select')}
              />
            </motion.div>
          )}

          {gameMode === 'multiplayer' && (
            <motion.div
              key="multiplayer"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <GameBoard onGameComplete={handleGameComplete} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}