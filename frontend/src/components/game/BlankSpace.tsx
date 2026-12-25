
// frontend/src/components/game/BlankSpace.tsx
import React from 'react'
import { useDroppable } from '@dnd-kit/core'
import { motion } from 'framer-motion'
import { cn } from '@/utils/cn'

interface BlankSpaceProps {
  position: number
  filledWord?: string
  isCorrect?: boolean
  isSelected?: boolean
  onClick?: () => void
}

export const BlankSpace: React.FC<BlankSpaceProps> = ({
  position,
  filledWord,
  isCorrect = false,
  isSelected = false,
  onClick,
}) => {
  const { isOver, setNodeRef } = useDroppable({
    id: `blank-${position}`,
    data: { position, type: 'blank-space' },
  })

  return (
    <motion.span role="button" tabIndex={0} aria-label={`Blank ${position + 1}`} onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onClick?.() } }}
      ref={setNodeRef}
      onClick={onClick}
      className={cn(
        'inline-block mx-1 px-3 py-1 min-w-[100px] text-center border-b-2 cursor-pointer transition-all duration-200',
        filledWord
          ? isCorrect
            ? 'border-green-500 bg-green-50 text-green-800 font-semibold'
            : 'border-red-500 bg-red-50 text-red-800 font-semibold'
          : 'border-parchment-400 bg-parchment-50 hover:border-burgundy-400 hover:bg-burgundy-50',
        isSelected && 'ring-2 ring-burgundy-500 ring-offset-2',
        isOver && 'border-burgundy-500 bg-burgundy-100 scale-105'
      )}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      {filledWord || (
        <span className="text-parchment-400 select-none">
          _______
        </span>
      )}
      
      {/* Visual feedback for drag over */}
      {isOver && (
        <motion.div
          className="absolute inset-0 bg-burgundy-200 rounded opacity-30"
          initial={{ scale: 0.8 }}
          animate={{ scale: 1.1 }}
          transition={{ duration: 0.2 }}
        />
      )}
    </motion.span>
  )
}