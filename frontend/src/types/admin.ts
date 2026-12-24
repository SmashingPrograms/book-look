  
  // frontend/src/types/admin.ts
  export interface AdminStats {
    total_users: number
    total_books: number
    total_passages: number
    total_games: number
    active_users_today: number
    processing_books: number
  }
  
  export interface UserManagement {
    id: number
    username: string
    email: string
    is_admin: boolean
    is_active: boolean
    total_points: number
    games_played: number
    created_at: string
  }
  
  export interface AnalyticsData {
    date: string
    games?: number
    difficulty?: number
    count?: number
  }