// frontend/src/tests/components/game/BlankSpace.test.tsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@/tests/utils/test-utils'
import { DndContext } from '@dnd-kit/core'
import { BlankSpace } from '@/components/game/BlankSpace'

describe('BlankSpace Component', () => {
  const renderWithDnd = (component: React.ReactElement) => {
    return render(
      <DndContext onDragEnd={() => {}}>
        {component}
      </DndContext>
    )
  }

  it('renders empty blank initially', () => {
    renderWithDnd(<BlankSpace position={0} />)
    
    expect(screen.getByText('_______')).toBeInTheDocument()
  })

  it('displays filled word when provided', () => {
    renderWithDnd(<BlankSpace position={0} filledWord="FILLED" />)
    
    expect(screen.getByText('FILLED')).toBeInTheDocument()
    expect(screen.queryByText('_______')).not.toBeInTheDocument()
  })

  it('applies correct styling for correct answers', () => {
    renderWithDnd(
      <BlankSpace position={0} filledWord="CORRECT" isCorrect={true} />
    )
    
    const blankElement = screen.getByText('CORRECT').closest('span')
    expect(blankElement).toHaveClass('border-green-500', 'bg-green-50', 'text-green-800')
  })

  it('applies correct styling for incorrect answers', () => {
    renderWithDnd(
      <BlankSpace position={0} filledWord="WRONG" isCorrect={false} />
    )
    
    const blankElement = screen.getByText('WRONG').closest('span')
    expect(blankElement).toHaveClass('border-red-500', 'bg-red-50', 'text-red-800')
  })

  it('handles click events', () => {
    const handleClick = vi.fn()
    renderWithDnd(<BlankSpace position={0} onClick={handleClick} />)
    
    fireEvent.click(screen.getByText('_______'))
    expect(handleClick).toHaveBeenCalledOnce()
  })

  it('applies selected styling when selected', () => {
    renderWithDnd(<BlankSpace position={0} isSelected={true} />)
    
    const blankElement = screen.getByRole('button', { name: 'Blank 1' })
    expect(blankElement).toHaveClass('ring-2', 'ring-burgundy-500')
  })
})