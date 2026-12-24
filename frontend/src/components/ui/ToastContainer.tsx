// frontend/src/components/ui/ToastContainer.tsx
import React from 'react'
import { AnimatePresence } from 'framer-motion'
import { Toast } from './Toast'
import { useUIStore } from '@/stores/useUIStore'

export const ToastContainer: React.FC = () => {
  const { notifications, removeNotification } = useUIStore()

  return (
    <div className="fixed top-4 right-4 z-50 space-y-3">
      <AnimatePresence>
        {notifications.map((toast) => (
          <Toast
            key={toast.id}
            toast={toast}
            onClose={removeNotification}
          />
        ))}
      </AnimatePresence>
    </div>
  )
}