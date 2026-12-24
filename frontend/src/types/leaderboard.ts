  // frontend/src/types/leaderboard.ts
  export interface LeaderboardEntry {
    rank: number
    username: string
    total_points: number
    games_played: number
    average_score: number
    highest_single_game: number
    current_streak: number
  }
  
  export interface PersonalStats {
    rank: number
    total_points: number
    games_played: number
    average_score: number
    percentile: number
  }