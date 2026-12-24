
// frontend/src/stores/useWebSocketStore.ts
import { create } from 'zustand'
import type { WebSocketMessage, LeaderboardEntry } from '@/types/websocket'
import { wsService } from '@/services/websocket'

interface WebSocketStore {
  isConnected: boolean
  gameRoomId: string | null
  connectedPlayers: string[]
  liveLeaderboard: LeaderboardEntry[]
  recentGameEvents: WebSocketMessage[]
  
  connectToGame: (roomId: string) => void
  connectToLeaderboard: () => void
  sendMessage: (message: WebSocketMessage) => void
  disconnect: () => void
  addGameEvent: (event: WebSocketMessage) => void
  updateLeaderboard: (leaderboard: LeaderboardEntry[]) => void
  updatePlayers: (players: string[]) => void
}

export const useWebSocketStore = create<WebSocketStore>((set, get) => ({
  isConnected: false,
  gameRoomId: null,
  connectedPlayers: [],
  liveLeaderboard: [],
  recentGameEvents: [],

  connectToGame: (roomId: string) => {
    wsService.connect(`/ws/game/${roomId}`)
    
    const unsubscribe = wsService.addListener((message: WebSocketMessage) => {
      switch (message.type) {
        case 'player_joined':
        case 'player_left':
          // Update connected players list
          if (message.players_count !== undefined) {
            // In a real implementation, you'd get the actual player list
            set({ connectedPlayers: Array(message.players_count).fill('').map((_, i) => `Player ${i + 1}`) })
          }
          break
          
        case 'player_progress':
        case 'hint_shared':
        case 'game_finished':
          get().addGameEvent(message)
          break
      }
    })
    
    set({ 
      isConnected: true, 
      gameRoomId: roomId,
    })
    
    // Store cleanup function for later use
    ;(window as any).__wsCleanup = unsubscribe
  },

  connectToLeaderboard: () => {
    wsService.connect('/ws/leaderboard')
    
    const unsubscribe = wsService.addListener((message: WebSocketMessage) => {
      if (message.type === 'leaderboard_update' && message.data?.top_players) {
        get().updateLeaderboard(message.data.top_players)
      }
    })
    
    set({ isConnected: true })
    ;(window as any).__wsLeaderboardCleanup = unsubscribe
  },

  sendMessage: (message: WebSocketMessage) => {
    wsService.send(message)
  },

  disconnect: () => {
    wsService.disconnect()
    
    // Cleanup listeners
    if ((window as any).__wsCleanup) {
      ;(window as any).__wsCleanup()
    }
    if ((window as any).__wsLeaderboardCleanup) {
      ;(window as any).__wsLeaderboardCleanup()
    }
    
    set({
      isConnected: false,
      gameRoomId: null,
      connectedPlayers: [],
      recentGameEvents: [],
    })
  },

  addGameEvent: (event: WebSocketMessage) => {
    const events = get().recentGameEvents
    set({
      recentGameEvents: [...events.slice(-19), event], // Keep last 20 events
    })
  },

  updateLeaderboard: (leaderboard: LeaderboardEntry[]) => {
    set({ liveLeaderboard: leaderboard })
  },

  updatePlayers: (players: string[]) => {
    set({ connectedPlayers: players })
  },
}))