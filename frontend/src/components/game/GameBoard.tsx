import { PassageRenderer } from './PassageRenderer'
// frontend/src/components/game/GameBoard.tsx
import React, { useRef, useState } from 'react'
import { DndContext, useSensor, useSensors, PointerSensor, DragEndEvent, DragStartEvent, DragOverlay } from '@dnd-kit/core'
import { AnimatePresence } from 'framer-motion'
import { WordChoice } from './WordChoice'
import { GameHeader } from './GameHeader'
import { HintPanel } from './HintPanel'
import { GameCompletion } from './GameCompletion'
import { useGameStore } from '@/stores/useGameStore'
import { useWebSocketStore } from '@/stores/useWebSocketStore'
import type { DragItem } from '@/types/ui'
import type { WordSubmission, HintRequest } from '@/types/game'

interface GameBoardProps {
  onGameComplete?: () => void
}

export const GameBoard: React.FC<GameBoardProps> = ({ onGameComplete }) => {
  const { currentGame, submitWord, getHint, completeRound, score, hintsUsed } = useGameStore()
  const { sendMessage, gameRoomId } = useWebSocketStore()
  
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }))

  const submitting = useRef(false)

  // Local game state
  const [filledBlanks, setFilledBlanks] = useState<Map<number, string>>(new Map())
  const [correctBlanks, setCorrectBlanks] = useState<Set<number>>(new Set())

  const [draggedItem, setDraggedItem] = useState<DragItem | null>(null)
  const [selectedBlank, setSelectedBlank] = useState<number | null>(null)
  const [showHints, setShowHints] = useState(false)
  const [gameCompleted, setGameCompleted] = useState(false)
  const [activeWord, setActiveWord] = useState<string | null>(null)

  // Parse expected words from blanked text
  const availableWords = [...(currentGame?.word_choices ?? [])]
  for (const word of filledBlanks.values()) {
    const index = availableWords.indexOf(word)
    if (index >= 0) availableWords.splice(index, 1)
  }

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
    if (!currentGame || filledBlanks.has(position) || submitting.current) return
    submitting.current = true

    try {
      const submission: WordSubmission = {
        round_id: currentGame.round_id,
        blank_position: position,
        submitted_word: word,
      }

      const response = await submitWord(submission)
      
      // Update local state
      if (!response.correct) return
      setFilledBlanks(prev => new Map(prev).set(position, word))

      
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
      if (totalCorrect === currentGame.total_blanks) {
        await handleGameCompletion()
      }
      
    } catch (error) {
      console.error('Failed to submit word:', error)
    } finally {
      submitting.current = false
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
      setShowHints(false)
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
    return <GameCompletion onPlayAgain={() => onGameComplete?.()} />
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <GameHeader
        game={currentGame}
        score={score}
        hintsUsed={hintsUsed}
        correctAnswers={correctBlanks.size}
        totalBlanks={currentGame.total_blanks}
      />

      <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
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
          <p className="mb-4">Drag a word into a blank, or select a blank and then a word. Select the same blank again for hints.</p>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            <AnimatePresence>
              {availableWords.map((word, index) => (
                <WordChoice
                  key={`${word}-${index}`}
                  word={word}
                  index={index}
                  onChoose={() => { if (selectedBlank !== null) void handleWordSubmission(selectedBlank, word) }}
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

