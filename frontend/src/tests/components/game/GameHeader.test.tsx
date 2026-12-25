// frontend/src/tests/components/game/GameHeader.test.tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@/tests/utils/test-utils'
import { GameHeader } from '@/components/game/GameHeader'
import { mockGameRound } from '@/tests/utils/test-utils'

describe('GameHeader Component', () => {
  const defaultProps = {
    game: mockGameRound,
    score: 150,
    hintsUsed: 2,
    correctAnswers: 3,
    totalBlanks: 5,
  }

  it('displays game information correctly', () => {
    render(<GameHeader {...defaultProps} />)
    
    expect(screen.getByText('Test Book')).toBeInTheDocument()
    expect(screen.getByText('by Test Author (1850)')).toBeInTheDocument()
    expect(screen.getByText('Moderate')).toBeInTheDocument() // Difficulty 5
  })

  it('displays score and stats correctly', () => {
    render(<GameHeader {...defaultProps} />)
    expect(screen.getByText(/150/)).toBeInTheDocument()
  })
})
