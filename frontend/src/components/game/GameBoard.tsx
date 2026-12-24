// frontend/src/components/game/GameBoard.tsx
import React, { useState, useEffect } from 'react'
import { DndContext, DragEndEvent, DragStartEvent, DragOverlay } from '@dnd-kit/core'
import { motion, AnimatePresence } from 'framer-motion'
import { WordChoice } from './WordChoice'
import { BlankSpace } from './BlankSpace'
import { GameHeader } from './GameHeader'
import { HintPanel } from './HintPanel'
import { GameCompletion } from './GameCompletion'
import { useGameStore } from '@/stores/useGameStore'
import { useWebSocketStore } from '@/stores/useWebSocketStore'
import type { DragItem, DropZone } from '@/types/ui'
import type { WordSubmission, HintRequest } from '@/types/game'
import { cn } from '@/utils/cn'
import toast from 'react-hot-toast'

interface GameBoardProps {
  onGameComplete?: () => void
}

export const GameBoard: React.FC<GameBoardProps> = ({ onGameComplete }) => {
  const { currentGame, submitWord, getHint, completeRound, score, hintsUsed } = useGameStore()
  const { sendMessage, gameRoomId } = useWebSocketStore()
  
  // Local game state
  const [filledBlanks, setFilledBlanks] = useState<Map<number, string>>(new Map())
  const [correctBlanks, setCorrectBlanks] = useState<Set<number>>(new Set())
  const [usedWords, setUsedWords] = useState<Set<string>>(new Set())
  const [draggedItem, setDraggedItem] = useState<DragItem | null>(null)
  const [selectedBlank, setSelectedBlank] = useState<number | null>(null)
  const [showHints, setShowHints] = useState(false)
  const [gameCompleted, setGameCompleted] = useState(false)
  const [activeWord, setActiveWord] = useState<string | null>(null)

  // Parse expected words from blanked text
  const expectedWords = currentGame?.expected_words || []
  const blanks = parseBlanksFromText(currentGame?.blanked_text || '')
  const availableWords = currentGame?.word_choices?.filter(word => !usedWords.has(word)) || []

  // Handle drag start
  const handleDragStart = (event: DragStartEvent) => {
    const word = event.active.data.current?.word
    if (word) {
      setDraggedItem({ id: event.active.id as string, word, type: 'word-choice' })
      setActiveWord(word)
    }
  }

  // Handle drag end - word dropped on blank
  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event
    setDraggedItem(null)
    setActiveWord(null)

    if (!over || !currentGame) return

    const word = active.data.current?.word as string
    const blankPosition = over.data.current?.position as number

    if (word && blankPosition !== undefined) {
      await handleWordSubmission(blankPosition, word)
    }
  }

  // Submit word to backend
  const handleWordSubmission = async (position: number, word: string) => {
    if (!currentGame || filledBlanks.has(position)) return

    try {
      const submission: WordSubmission = {
        round_id: currentGame.round_id,
        blank_position: position,
        submitted_word: word,
      }

      const response = await submitWord(submission)
      
      // Update local state
      setFilledBlanks(prev => new Map(prev).set(position, word))
      setUsedWords(prev => new Set(prev).add(word))
      
      if (response.correct) {
        setCorrectBlanks(prev => new Set(prev).add(position))
        
        // Send progress to multiplayer room
        if (gameRoomId) {
          sendMessage({
            type: 'word_placed',
            user: 'current_user', // Would get from auth store
            word,
            position,
            correct: true,
          })
        }
      }

      // Check if game is complete
      const totalCorrect = correctBlanks.size + (response.correct ? 1 : 0)
      if (totalCorrect === expectedWords.length) {
        await handleGameCompletion()
      }
      
    } catch (error) {
      console.error('Failed to submit word:', error)
    }
  }

  // Handle hint request
  const handleHintRequest = async (hintType: string) => {
    if (!currentGame || selectedBlank === null) return

    try {
      const request: HintRequest = {
        round_id: currentGame.round_id,
        word_position: selectedBlank,
        hint_type: hintType as any,
      }

      await getHint(request)
      setShowHints(false)
      
      // Send hint usage to multiplayer room
      if (gameRoomId) {
        sendMessage({
          type: 'hint_used',
          user: 'current_user',
          hint_type: hintType,
          word_position: selectedBlank,
        })
      }
      
    } catch (error) {
      console.error('Failed to get hint:', error)
    }
  }

  // Complete the game round
  const handleGameCompletion = async () => {
    if (!currentGame) return

    try {
      const result = await completeRound(currentGame.round_id)
      setGameCompleted(true)
      
      // Send completion to multiplayer room
      if (gameRoomId) {
        sendMessage({
          type: 'game_completed',
          user: 'current_user',
          score: result.final_score,
          time: Date.now(), // Would track actual time
        })
      }

      // Notify parent component
      onGameComplete?.()
      
    } catch (error) {
      console.error('Failed to complete game:', error)
    }
  }

  // Handle blank click for hint selection
  const handleBlankClick = (position: number) => {
    if (filledBlanks.has(position)) return
    
    if (selectedBlank === position) {
      setShowHints(!showHints)
    } else {
      setSelectedBlank(position)
      setShowHints(true)
    }
  }

  if (!currentGame) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-ink-500">No active game. Start a new game to play!</p>
      </div>
    )
  }

  if (gameCompleted) {
    return <GameCompletion onPlayAgain={() => window.location.reload()} />
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <GameHeader
        game={currentGame}
        score={score}
        hintsUsed={hintsUsed}
        correctAnswers={correctBlanks.size}
        totalBlanks={expectedWords.length}
      />

      <DndContext onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        {/* Game Passage */}
        <div className="bg-parchment-50 rounded-xl p-8 border-2 border-parchment-200 shadow-book">
          <div className="prose prose-lg max-w-none">
            <PassageRenderer
              text={currentGame.blanked_text}
              filledBlanks={filledBlanks}
              correctBlanks={correctBlanks}
              selectedBlank={selectedBlank}
              onBlankClick={handleBlankClick}
            />
          </div>
        </div>

        {/* Word Choices */}
        <div className="bg-white rounded-xl p-6 border border-parchment-200 shadow-page">
          <h3 className="text-lg font-heading font-semibold text-ink-800 mb-4">
            Word Choices
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            <AnimatePresence>
              {availableWords.map((word, index) => (
                <WordChoice
                  key={`${word}-${index}`}
                  word={word}
                  index={index}
                  isActive={activeWord === word}
                />
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Drag Overlay */}
        <DragOverlay>
          {draggedItem && (
            <WordChoice
              word={draggedItem.word}
              index={-1}
              isActive={true}
              isDragging={true}
            />
          )}
        </DragOverlay>
      </DndContext>

      {/* Hint Panel */}
      <AnimatePresence>
        {showHints && selectedBlank !== null && (
          <HintPanel
            isOpen={showHints}
            onClose={() => setShowHints(false)}
            onHintRequest={handleHintRequest}
            wordPosition={selectedBlank}
            currentScore={score}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

// Helper function to parse blanks from text
function parseBlanksFromText(text: string): DropZone[] {
  const blankRegex = /_____\((\d+)\)/g
  const blanks: DropZone[] = []
  let match

  while ((match = blankRegex.exec(text)) !== null) {
    blanks.push({
      id: `blank-${match[1]}`,
      position: parseInt(match[1]) - 1, // Convert to 0-based index
      expectedWord: '', // Would be filled from expected words
      filled: false,
    })
  }

  return blanks
}