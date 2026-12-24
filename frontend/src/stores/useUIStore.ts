
// frontend/src/stores/useUIStore.ts
import { create } from 'zustand'
import type { UIStore, ToastMessage, LoadingState, ErrorState } from '@/types/ui'

export const useUIStore = create<UIStore>((set, get) => ({
  theme: 'light',
  sidebarOpen: false,
  notifications: [],
  loading: { isLoading: false },
  error: { hasError: false },

  setTheme: (theme: 'light' | 'dark') => {
    set({ theme })
    localStorage.setItem('theme', theme)
  },

  toggleSidebar: () => {
    set({ sidebarOpen: !get().sidebarOpen })
  },

  addNotification: (notification: Omit<ToastMessage, 'id'>) => {
    const id = Date.now().toString()
    const newNotification: ToastMessage = {
      ...notification,
      id,
      duration: notification.duration || 5000,
    }
    
    set({
      notifications: [...get().notifications, newNotification],
    })
    
    // Auto-remove notification after duration
    setTimeout(() => {
      get().removeNotification(id)
    }, newNotification.duration)
  },

  removeNotification: (id: string) => {
    set({
      notifications: get().notifications.filter(n => n.id !== id),
    })
  },

  setLoading: (loading: LoadingState) => {
    set({ loading })
  },

  setError: (error: ErrorState) => {
    set({ error })
  },

  clearError: () => {
    set({ error: { hasError: false } })
  },
}))