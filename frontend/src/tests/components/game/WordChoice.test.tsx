
// frontend/src/tests/components/game/WordChoice.test.tsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@/tests/utils/test-utils'
import { DndContext } from '@dnd-kit/core'
import { WordChoice } from '@/components/game/WordChoice'

describe('WordChoice Component', () => {
  const renderWithDnd = (component: React.ReactElement) => {
    return render(
      <DndContext onDragEnd={() => {}}>
        {component}
      </DndContext>
    )
  }

  it('renders word correctly', () => {
    renderWithDnd(<WordChoice word="EXAMPLE" index={0} />)
    
    expect(screen.getByText('EXAMPLE')).toBeInTheDocument()
  })

  it('applies active styling when active', () => {
    renderWithDnd(<WordChoice word="ACTIVE" index={0} isActive={true} />)
    
    const wordElement = screen.getByText('ACTIVE').closest('div')
    expect(wordElement).toHaveClass('border-burgundy-500')
  })

  it('applies dragging styling when dragging', () => {
    renderWithDnd(<WordChoice word="DRAGGING" index={0} isDragging={true} />)
    
    const wordElement = screen.getByText('DRAGGING').closest('div')
    expect(wordElement).toHaveClass('shadow-lg', 'scale-105', 'rotate-2')
  })

  it('is draggable', () => {
    renderWithDnd(<WordChoice word="DRAGGABLE" index={0} />)
    
    const wordElement = screen.getByText('DRAGGABLE').closest('div')
    expect(wordElement).toHaveClass('cursor-grab')
  })
})