
  
  // frontend/src/services/leaderboard.ts
  import type { LeaderboardEntry, PersonalStats } from '@/types/leaderboard'
  import { api } from './api'
  
  export const leaderboardService = {
    async getLeaderboard(limit = 50): Promise<LeaderboardEntry[]> {
      return api.get<LeaderboardEntry[]>('/api/leaderboard/', { limit })
    },
  
    async getPersonalStats(): Promise<PersonalStats> {
      return api.get<PersonalStats>('/api/leaderboard/personal')
    },
  
    async updateLeaderboard(): Promise<{ message: string }> {
      return api.post<{ message: string }>('/api/leaderboard/update')
    },
  }