
  // frontend/src/services/websocket.ts
  import type { WebSocketMessage } from '@/types/websocket'
  
  class WebSocketService {
    private socket: WebSocket | null = null
    private reconnectAttempts = 0
    private maxReconnectAttempts = 5
    private reconnectInterval = 1000
    private listeners: ((message: WebSocketMessage) => void)[] = []
  
    connect(endpoint: string) {
      const wsUrl = `${import.meta.env.VITE_WS_URL || window.location.origin.replace(/^http/, 'ws')}${endpoint}`
      
      try {
        this.socket = new WebSocket(wsUrl)
        
        this.socket.onopen = () => {
          console.log('WebSocket connected')
          this.reconnectAttempts = 0
        }
        
        this.socket.onmessage = (event) => {
          try {
            const message: WebSocketMessage = JSON.parse(event.data)
            this.listeners.forEach(listener => listener(message))
          } catch (error) {
            console.error('Failed to parse WebSocket message:', error)
          }
        }
        
        this.socket.onclose = () => {
          console.log('WebSocket disconnected')
          this.attemptReconnect(endpoint)
        }
        
        this.socket.onerror = (error) => {
          console.error('WebSocket error:', error)
        }
      } catch (error) {
        console.error('Failed to connect WebSocket:', error)
      }
    }
  
    private attemptReconnect(endpoint: string) {
      if (this.reconnectAttempts < this.maxReconnectAttempts) {
        this.reconnectAttempts++
        setTimeout(() => {
          console.log(`Attempting to reconnect WebSocket (${this.reconnectAttempts}/${this.maxReconnectAttempts})`)
          this.connect(endpoint)
        }, this.reconnectInterval * this.reconnectAttempts)
      }
    }
  
    send(message: WebSocketMessage) {
      if (this.socket && this.socket.readyState === WebSocket.OPEN) {
        this.socket.send(JSON.stringify(message))
      } else {
        console.warn('WebSocket is not connected')
      }
    }
  
    addListener(listener: (message: WebSocketMessage) => void) {
      this.listeners.push(listener)
      
      // Return cleanup function
      return () => {
        this.listeners = this.listeners.filter(l => l !== listener)
      }
    }
  
    disconnect() {
      if (this.socket) {
        this.socket.onclose = null
        this.socket.close()
        this.socket = null
      }
      this.listeners = []
    }
  }
  
  export const wsService = new WebSocketService()