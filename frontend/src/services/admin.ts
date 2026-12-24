
  // frontend/src/services/admin.ts
  import type { AdminStats, UserManagement, AnalyticsData } from '@/types/admin'
  import { api } from './api'
  
  export const adminService = {
    async getStats(): Promise<AdminStats> {
      return api.get<AdminStats>('/api/admin/stats')
    },
  
    async getUsers(): Promise<UserManagement[]> {
      return api.get<UserManagement[]>('/api/admin/users')
    },
  
    async toggleUserAdmin(userId: number): Promise<{ message: string }> {
      return api.patch<{ message: string }>(`/api/admin/users/${userId}/admin`)
    },
  
    async toggleUserActive(userId: number): Promise<{ message: string }> {
      return api.patch<{ message: string }>(`/api/admin/users/${userId}/active`)
    },
  
    async getDailyGamesAnalytics(days = 7): Promise<AnalyticsData[]> {
      return api.get<AnalyticsData[]>('/api/admin/analytics/daily-games', { days })
    },
  
    async getDifficultyDistribution(): Promise<AnalyticsData[]> {
      return api.get<AnalyticsData[]>('/api/admin/analytics/difficulty-distribution')
    },
  }