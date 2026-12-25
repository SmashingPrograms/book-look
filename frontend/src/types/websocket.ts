// frontend/src/types/websocket.ts
  export interface WebSocketMessage {
    type: string
    data?: any
    user?: string
    [key: string]: any
  }
  
  export interface PlayerProgress {
    type: 'player_progress'
    user: string
    word: string
    position: number
    correct: boolean
  }
  
  export interface GameCompletion {
    type: 'game_finished'
    user: string
    score: number
    time: number
  }
  
  export interface LeaderboardUpdate {
    type: 'leaderboard_update'
    data: {
      top_players?: LeaderboardEntry[]
      recent_completion?: {
        user: string
        score: number
      }
    }
  }
import type { LeaderboardEntry } from './leaderboard'
export type { LeaderboardEntry }
