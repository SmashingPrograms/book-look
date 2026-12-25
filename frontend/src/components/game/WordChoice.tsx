
// frontend/src/components/game/WordChoice.tsx
import React from 'react'
import { useDraggable } from '@dnd-kit/core'
import { motion } from 'framer-motion'
import { cn } from '@/utils/cn'

interface WordChoiceProps {
  word: string
  index: number
  onChoose?: () => void
  isActive?: boolean
  isDragging?: boolean
}

export const WordChoice: React.FC<WordChoiceProps> = ({
  word,
  index,
  onChoose,
  isActive = false,
  isDragging = false,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging: isDnd,
  } = useDraggable({
    id: `word-${word}-${index}`,
    data: { word, type: 'word-choice' },
  })

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      onClick={onChoose}
      onKeyDown={event => { if (event.key === "Enter") onChoose?.(); else listeners?.onKeyDown?.(event) }}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className={cn(
        'relative px-4 py-3 bg-white border-2 border-burgundy-200 rounded-lg cursor-grab select-none transition-all duration-200 text-center font-medium text-ink-800 shadow-sm',
        'hover:border-burgundy-400 hover:shadow-md',
        'active:cursor-grabbing',
        isDnd && 'opacity-50 cursor-grabbing',
        isActive && 'border-burgundy-500 shadow-md bg-burgundy-50',
        isDragging && 'shadow-lg scale-105 rotate-2'
      )}
    >
      <span className="block truncate">{word}</span>
      
      {/* Glow effect when dragging */}
      {(isDnd || isActive) && (
        <motion.div
          className="absolute inset-0 bg-burgundy-200 rounded-lg -z-10"
          initial={{ scale: 1, opacity: 0.3 }}
          animate={{ scale: 1.1, opacity: 0.1 }}
          transition={{ duration: 0.3, repeat: Infinity, repeatType: 'reverse' }}
        />
      )}
    </motion.div>
  )
}