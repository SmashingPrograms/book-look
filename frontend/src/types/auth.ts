// frontend/src/types/auth.ts
export interface User {
    id: number
    username: string
    email: string
    is_admin: boolean
    avatar_url: string
    total_points: number
    games_played: number
  }
  
  export interface LoginCredentials {
    username: string
    password: string
  }
  
  export interface RegisterData {
    username: string
    email: string
    password: string
  }
  
  export interface AuthResponse {
    access_token: string
    token_type: string
    user: User
  }
export interface AuthStore {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  login(data: LoginCredentials): Promise<void>
  register(data: RegisterData): Promise<void>
  logout(): void
  updateUser(user: Partial<User>): void
}
