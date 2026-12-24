// frontend/src/components/ui/Toast.tsx
import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, CheckCircle, XCircle, AlertCircle, Info } from 'lucide-react'
import { cn } from '@/utils/cn'
import type { ToastMessage } from '@/types/ui'

interface ToastProps {
  toast: ToastMessage
  onClose: (id: string) => void
}

export const Toast: React.FC<ToastProps> = ({ toast, onClose }) => {
  const icons = {
    success: <CheckCircle className="w-5 h-5 text-green-600" />,
    error: <XCircle className="w-5 h-5 text-red-600" />,
    warning: <AlertCircle className="w-5 h-5 text-yellow-600" />,
    info: <Info className="w-5 h-5 text-blue-600" />,
  }

  const backgrounds = {
    success: 'bg-green-50 border-green-200',
    error: 'bg-red-50 border-red-200',
    warning: 'bg-yellow-50 border-yellow-200',
    info: 'bg-blue-50 border-blue-200',
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 50, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -50, scale: 0.9 }}
      className={cn(
        'flex items-start space-x-3 p-4 rounded-lg border shadow-lg max-w-sm',
        backgrounds[toast.type]
      )}
    >
      {icons[toast.type]}
      
      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-medium text-ink-900">{toast.title}</h4>
        {toast.message && (
          <p className="text-sm text-ink-600 mt-1">{toast.message}</p>
        )}
      </div>
      
      <button
        onClick={() => onClose(toast.id)}
        className="text-ink-400 hover:text-ink-600 transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
    </motion.div>
  )
}