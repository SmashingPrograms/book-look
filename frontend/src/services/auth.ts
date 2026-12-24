// frontend/src/services/auth.ts
import type { AuthResponse, LoginCredentials, RegisterData, User } from '@/types/auth'
import { api } from './api'

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const formData = new FormData()
    formData.append('username', credentials.username)
    formData.append('password', credentials.password)
    
    return api.post<AuthResponse>('/api/auth/login', formData)
  },

  async register(data: RegisterData): Promise<AuthResponse> {
    return api.post<AuthResponse>('/api/auth/register', data)
  },

  async getCurrentUser(): Promise<User> {
    return api.get<User>('/api/auth/me')
  },

  async uploadAvatar(file: File): Promise<{ avatar_url: string }> {
    return api.uploadFile<{ avatar_url: string }>('/api/auth/upload-avatar', file)
  },

  logout() {
    localStorage.removeItem('auth_token')
  },
}