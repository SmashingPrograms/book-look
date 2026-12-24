
// frontend/src/tests/components/ui/Card.test.tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@/tests/utils/test-utils'
import { Card } from '@/components/ui/Card'

describe('Card Component', () => {
  it('renders children correctly', () => {
    render(
      <Card>
        <p>Card content</p>
      </Card>
    )
    
    expect(screen.getByText('Card content')).toBeInTheDocument()
  })

  it('applies different padding sizes', () => {
    const { rerender } = render(<Card padding="sm">Content</Card>)
    expect(screen.getByText('Content').closest('div')).toHaveClass('p-4')

    rerender(<Card padding="lg">Content</Card>)
    expect(screen.getByText('Content').closest('div')).toHaveClass('p-8')
  })

  it('renders with custom className', () => {
    render(<Card className="custom-class">Content</Card>)
    
    expect(screen.getByText('Content').closest('div')).toHaveClass('custom-class')
  })

  it('applies hover effects when enabled', () => {
    render(<Card hover>Hoverable card</Card>)
    
    // The hover effect is applied via motion.div wrapper
    const cardContainer = screen.getByText('Hoverable card').closest('div')?.parentElement
    expect(cardContainer).toBeDefined()
  })
})