
// frontend/src/stores/useGameStore.ts
import { create } from 'zustand'
import type {
  GameStore,
  GameRound,
  WordSubmission,
  WordSubmissionResponse,
  HintRequest,
  HintResponse,
  GameCompletionResponse,
} from '@/types/game'
import { gameService } from '@/services/game'
import { useAuthStore } from './useAuthStore'
import toast from 'react-hot-toast'

export const useGameStore = create<GameStore>((set, get) => ({
  currentGame: null,
  gameHistory: [],
  isPlaying: false,
  score: 0,
  hintsUsed: 0,

  startGame: async (difficulty: number) => {
    try {
      set({ isPlaying: true })
      const gameRound = await gameService.startGame({
        difficulty,
        session_type: 'single',
      })
      
      set({
        currentGame: gameRound,
        score: 0,
        hintsUsed: 0,
      })
      
      toast.success(`Started ${gameRound.book_title} - Difficulty ${difficulty}`)
    } catch (error: any) {
      set({ isPlaying: false })
      const message = error.response?.data?.detail || 'Failed to start game'
      toast.error(message)
      throw error
    }
  },

  submitWord: async (submission: WordSubmission): Promise<WordSubmissionResponse> => {
    try {
      const response = await gameService.submitWord(submission)
      
      // Update score
      const currentScore = get().score
      set({ score: currentScore + response.score_change })
      
      if (response.correct) {
        toast.success('Correct! Well done!')
      } else {
        toast.error(`Incorrect. The word was "${response.expected_word}"`)
      }
      
      return response
    } catch (error: any) {
      const message = error.response?.data?.detail || 'Failed to submit word'
      toast.error(message)
      throw error
    }
  },

  getHint: async (request: HintRequest): Promise<HintResponse> => {
    try {
      const response = await gameService.getHint(request)
      
      // Update hints used count and score
      const currentHintsUsed = get().hintsUsed
      const currentScore = get().score
      set({
        hintsUsed: currentHintsUsed + 1,
        score: Math.max(0, currentScore - response.point_cost),
      })
      
      toast(response.hint_text, {
        duration: 5000,
        icon: '💡',
      })
      
      return response
    } catch (error: any) {
      const message = error.response?.data?.detail || 'Failed to get hint'
      toast.error(message)
      throw error
    }
  },

  completeRound: async (roundId: number): Promise<GameCompletionResponse> => {
    try {
      const response = await gameService.completeRound(roundId)
      
      // Update user's total points in auth store
      const authStore = useAuthStore.getState()
      if (authStore.user) {
        authStore.updateUser({
          total_points: authStore.user.total_points + response.final_score,
          games_played: authStore.user.games_played + 1,
        })
      }
      
      // Add to game history
      const currentGame = get().currentGame
      if (currentGame) {
        const gameHistory = get().gameHistory
        set({
          gameHistory: [...gameHistory, currentGame],
        })
      }
      
      set({
        isPlaying: false,
        score: response.final_score,
      })
      
      toast.success(`Game completed! Final score: ${response.final_score}`)
      
      return response
    } catch (error: any) {
      const message = error.response?.data?.detail || 'Failed to complete round'
      toast.error(message)
      throw error
    }
  },

  resetGame: () => {
    set({
      currentGame: null,
      isPlaying: false,
      score: 0,
      hintsUsed: 0,
    })
  },
}))