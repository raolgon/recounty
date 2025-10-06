import React, { createContext, useContext, useCallback, type ReactNode } from 'react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

interface ToastContextType {
  addToast: (type: ToastType, title: string, message?: string, duration?: number) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

interface ToastProviderProps {
  children: ReactNode;
}

export function ToastProvider({ children }: ToastProviderProps) {
  const addToast = useCallback((type: ToastType, title: string, message?: string, duration?: number) => {
    const defaultDurations = {
      success: 3000,  // 3 seconds for success
      error: 5000,    // 5 seconds for errors
      warning: 5000,  // 5 seconds for warnings
      info: 4000      // 4 seconds for info
    };

    const toastDuration = duration || defaultDurations[type];

    // Create DaisyUI toast
    const toastElement = document.createElement('div');
    toastElement.className = `alert alert-${type} shadow-lg max-w-sm toast toast-end`;
    toastElement.innerHTML = `
      <div class="flex items-start gap-3">
        <div class="flex-shrink-0 mt-0.5">
          ${getToastIcon(type)}
        </div>
        <div class="flex-1 min-w-0">
          <h4 class="font-semibold text-sm">${title}</h4>
          ${message ? `<p class="text-sm mt-1 opacity-90">${message}</p>` : ''}
        </div>
        <button class="flex-shrink-0 btn btn-ghost btn-sm btn-circle hover:bg-opacity-20" onclick="this.parentElement.parentElement.remove()">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div class="w-full bg-black bg-opacity-10 rounded-full h-1 mt-3 overflow-hidden">
        <div class="h-full bg-current transition-all duration-50 ease-linear progress-bar"
             style="animation-duration: ${toastDuration}ms; background-color: currentColor; opacity: 0.3">
        </div>
      </div>
    `;

    // Add to DOM
    const container = document.querySelector('.toast-container') || document.body;
    container.appendChild(toastElement);

    // Trigger entrance animation
    setTimeout(() => {
      toastElement.classList.add('animate-in');
    }, 10);

    // Auto-remove after duration
    setTimeout(() => {
      toastElement.classList.add('animate-out');
      setTimeout(() => {
        if (toastElement.parentNode) {
          toastElement.parentNode.removeChild(toastElement);
        }
      }, 300);
    }, toastDuration);
  }, []);

  const value: ToastContextType = {
    addToast
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
    </ToastContext.Provider>
  );
}

function getToastIcon(type: ToastType): string {
  const icons = {
    success: `<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>`,
    error: `<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>`,
    warning: `<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
    </svg>`,
    info: `<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>`
  };
  return icons[type];
}

export function useToast() {
  const context = useContext(ToastContext);
  if (context === undefined) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}