
  // frontend/src/types/ui.ts
  export interface DragItem {
    id: string
    word: string
    type: 'word-choice'
  }
  
  export interface DropZone {
    id: string
    position: number
    expectedWord: string
    filled: boolean
    isCorrect?: boolean
  }
  
  export interface ToastMessage {
    id: string
    type: 'success' | 'error' | 'info' | 'warning'
    title: string
    message?: string
    duration?: number
  }
  
  export interface LoadingState {
    isLoading: boolean
    message?: string
  }
  
  export interface ErrorState {
    hasError: boolean
    message?: string
    code?: string
  }