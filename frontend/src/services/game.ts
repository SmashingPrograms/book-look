// frontend/src/services/game.ts
import type {
    GameStartRequest,
    GameRound,
    WordSubmission,
    WordSubmissionResponse,
    HintRequest,
    HintResponse,
    GameCompletionResponse,
  } from '@/types/game'
  import { api } from './api'
  
  export const gameService = {
    async startGame(request: GameStartRequest): Promise<GameRound> {
      return api.post<GameRound>('/api/games/start', request)
    },
  
    async submitWord(submission: WordSubmission): Promise<WordSubmissionResponse> {
      return api.post<WordSubmissionResponse>('/api/games/submit-word', submission)
    },
  
    async getHint(request: HintRequest): Promise<HintResponse> {
      return api.post<HintResponse>('/api/games/hint', request)
    },
  
    async completeRound(roundId: number): Promise<GameCompletionResponse> {
      return api.post<GameCompletionResponse>(`/api/games/complete-round?round_id=${roundId}`)
    },
  }