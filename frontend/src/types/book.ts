// frontend/src/types/book.ts
export interface Book {
    id: number
    title: string
    author: string
    year: number
    genre: string
    simple_title: string
    processing_status: 'pending' | 'processing' | 'completed' | 'error'
    word_count: number
    reading_level: number
    passages_count: number
  }
  
  export interface BookCreate {
    title: string
    author: string
    year: number
    genre: string
    gutenberg_url: string
    start_marker: string
    end_marker: string
  }
  
  export interface Passage {
    id: number
    text: string
    difficulty_level: number
    word_count: number
    complexity_score: number
    is_usable: boolean
  }
  
