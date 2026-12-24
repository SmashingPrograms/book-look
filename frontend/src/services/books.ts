
  // frontend/src/services/books.ts
  import type { Book, BookCreate, Passage } from '@/types/book'
  import { api } from './api'
  
  export const booksService = {
    async getBooks(skip = 0, limit = 100): Promise<Book[]> {
      return api.get<Book[]>('/api/books/', { skip, limit })
    },
  
    async getBook(id: number): Promise<Book> {
      return api.get<Book>(`/api/books/${id}`)
    },
  
    async createBook(data: BookCreate): Promise<Book> {
      return api.post<Book>('/api/books/', data)
    },
  
    async deleteBook(id: number): Promise<{ message: string }> {
      return api.delete<{ message: string }>(`/api/books/${id}`)
    },
  
    async getBookPassages(id: number, difficulty?: number): Promise<Passage[]> {
      const params = difficulty ? { difficulty } : {}
      return api.get<Passage[]>(`/api/books/${id}/passages`, params)
    },
  }