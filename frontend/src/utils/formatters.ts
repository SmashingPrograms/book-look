
  // frontend/src/utils/formatters.ts
  export const formatters = {
    points(points: number): string {
      if (points >= 1000000) {
        return `${(points / 1000000).toFixed(1)}M`
      }
      if (points >= 1000) {
        return `${(points / 1000).toFixed(1)}K`
      }
      return points.toString()
    },
  
    percentage(value: number, total: number): string {
      if (total === 0) return '0%'
      return `${Math.round((value / total) * 100)}%`
    },
  
    time(seconds: number): string {
      const minutes = Math.floor(seconds / 60)
      const remainingSeconds = Math.floor(seconds % 60)
      return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
    },
  
    date(date: string | Date): string {
      return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }).format(new Date(date))
    },
  
    dateTime(date: string | Date): string {
      return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(date))
    },
  
    ordinal(num: number): string {
      const suffixes = ['th', 'st', 'nd', 'rd']
      const value = num % 100
      return num + (suffixes[(value - 20) % 10] || suffixes[value] || suffixes[0])
    },
  }