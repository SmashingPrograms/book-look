
// frontend/src/components/game/PassageRenderer.tsx
import React from 'react'
import { BlankSpace } from './BlankSpace'
import { motion } from 'framer-motion'

interface PassageRendererProps {
  text: string
  filledBlanks: Map<number, string>
  correctBlanks: Set<number>
  selectedBlank: number | null
  onBlankClick: (position: number) => void
}

export const PassageRenderer: React.FC<PassageRendererProps> = ({
  text,
  filledBlanks,
  correctBlanks,
  selectedBlank,
  onBlankClick,
}) => {
  // Parse the text and replace blanks with BlankSpace components
  const renderText = () => {
    const parts = text.split(/(_____\(\d+\))/)
    
    return parts.map((part, index) => {
      const blankMatch = part.match(/_____\((\d+)\)/)
      
      if (blankMatch) {
        const position = parseInt(blankMatch[1]) - 1 // Convert to 0-based
        const filledWord = filledBlanks.get(position)
        const isCorrect = correctBlanks.has(position)
        const isSelected = selectedBlank === position
        
        return (
          <BlankSpace
            key={`blank-${position}`}
            position={position}
            filledWord={filledWord}
            isCorrect={isCorrect}
            isSelected={isSelected}
            onClick={() => onBlankClick(position)}
          />
        )
      }
      
      return <span key={index}>{part}</span>
    })
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="text-ink-800 leading-relaxed font-serif text-lg"
    >
      {renderText()}
    </motion.div>
  )
}