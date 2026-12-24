// frontend/src/components/ui/ProgressBar.tsx
import React from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/utils/cn'

interface ProgressBarProps {
  value: number
  max: number
  className?: string
  label?: string
  showPercentage?: boolean
  color?: 'primary' | 'success' | 'warning' | 'error'
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max,
  className,
  label,
  showPercentage = false,
  color = 'primary',
}) => {
  const percentage = Math.min((value / max) * 100, 100)
  
  const colors = {
    primary: 'bg-burgundy-600',
    success: 'bg-green-600',
    warning: 'bg-yellow-600',
    error: 'bg-red-600',
  }

  return (
    <div className={cn('space-y-2', className)}>
      {(label || showPercentage) && (
        <div className="flex justify-between items-center text-sm">
          {label && <span className="text-ink-700 font-medium">{label}</span>}
          {showPercentage && (
            <span className="text-ink-500">{Math.round(percentage)}%</span>
          )}
        </div>
      )}
      
      <div className="w-full bg-parchment-200 rounded-full h-2 overflow-hidden">
        <motion.div
          className={cn('h-full rounded-full', colors[color])}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
      </div>
    </div>
  )
}