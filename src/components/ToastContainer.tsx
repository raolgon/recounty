// ToastContainer is no longer needed with DaisyUI toast system
// Toasts are now managed directly in the DOM by ToastContext

import { cn } from '../lib/utils'

interface ToastContainerProps {
  className?: string
}

export default function ToastContainer({ className }: ToastContainerProps) {
  return (
    <div className={cn(
      'toast-container',
      className
    )}>
      {/* Toast container for DaisyUI toasts */}
    </div>
  )
}