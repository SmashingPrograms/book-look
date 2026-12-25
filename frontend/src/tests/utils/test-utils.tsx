// frontend/src/tests/utils/test-utils.tsx
import { vi } from 'vitest'
import React, { ReactElement } from 'react'
import { render, RenderOptions } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'

// Mock stores for testing
export const createMockAuthStore = (overrides = {}) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  login: vi.fn(),
  register: vi.fn(),
  logout: vi.fn(),
  updateUser: vi.fn(),
  ...overrides,
})

export const createMockGameStore = (overrides = {}) => ({
  currentGame: null,
  gameHistory: [],
  isPlaying: false,
  score: 0,
  hintsUsed: 0,
  startGame: vi.fn(),
  submitWord: vi.fn(),
  getHint: vi.fn(),
  completeRound: vi.fn(),
  resetGame: vi.fn(),
  ...overrides,
})

export const createMockUIStore = (overrides = {}) => ({
  theme: 'light' as const,
  sidebarOpen: false,
  notifications: [],
  loading: { isLoading: false },
  error: { hasError: false },
  setTheme: vi.fn(),
  toggleSidebar: vi.fn(),
  addNotification: vi.fn(),
  removeNotification: vi.fn(),
  setLoading: vi.fn(),
  setError: vi.fn(),
  clearError: vi.fn(),
  ...overrides,
})

// Test wrapper component
const AllTheProviders = ({ children }: { children: React.ReactNode }) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  })

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        {children}
        <Toaster />
      </BrowserRouter>
    </QueryClientProvider>
  )
}

// Custom render function
const customRender = (
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) => render(ui, { wrapper: AllTheProviders, ...options })

export * from '@testing-library/react'
export { customRender as render }

// Mock data generators
export const mockUser = {
  id: 1,
  username: 'testuser',
  email: 'test@example.com',
  is_admin: false,
  avatar_url: '/static/avatars/default.png',
  total_points: 1500,
  games_played: 10,
}

export const mockGameRound = {
  round_id: 1,
  session_id: 1,
  passage_id: 1,
  book_title: 'Test Book',
  book_author: 'Test Author',
  book_year: 1850,
  difficulty: 5,
  blanked_text: 'This is a _____(1) passage with _____(2) blanks.',
  word_choices: ['TEST', 'SAMPLE', 'EXAMPLE', 'DEMO'],
  total_blanks: 2,
}

export const mockLeaderboardEntry = {
  rank: 1,
  username: 'topplayer',
  total_points: 5000,
  games_played: 50,
  average_score: 100,
  highest_single_game: 200,
  current_streak: 5,
}