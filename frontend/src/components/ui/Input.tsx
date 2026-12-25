// frontend/src/components/ui/Input.tsx
import React from 'react'
import { cn } from '@/utils/cn'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  icon?: React.ReactNode
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  icon,
  className,
  ...props
}) => {
  const generatedId = React.useId()
  const id = props.id ?? generatedId
  return (
    <div className="space-y-2">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-ink-700">
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <span className="text-ink-400">{icon}</span>
          </div>
        )}
        <input
          className={cn(
            'block w-full rounded-lg border border-parchment-300 bg-white px-3 py-2.5 text-ink-900 placeholder-ink-400 focus:border-burgundy-500 focus:ring-2 focus:ring-burgundy-500 focus:ring-offset-2 disabled:bg-parchment-50 disabled:cursor-not-allowed',
            icon && 'pl-10',
            error && 'border-red-500 focus:border-red-500 focus:ring-red-500',
            className
          )}
          {...props} id={id}
        />
      </div>
      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}
    </div>
  )
}