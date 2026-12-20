import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { CheckCircle2, CircleAlert, Info, TriangleAlert, X } from 'lucide-react'
import { cn } from '../../lib/utils'
import { ToastContext } from './toast-context'

const VARIANTS = {
  success: {
    label: 'Success',
    icon: CheckCircle2,
    className: 'border-moss/25 bg-surface text-ink',
    iconClassName: 'text-moss bg-moss-soft',
  },
  info: {
    label: 'Info',
    icon: Info,
    className: 'border-indigo/25 bg-surface text-ink',
    iconClassName: 'text-indigo bg-indigo-soft',
  },
  warning: {
    label: 'Warning',
    icon: TriangleAlert,
    className: 'border-amber/25 bg-surface text-ink',
    iconClassName: 'text-amber bg-amber-soft',
  },
  error: {
    label: 'Error',
    icon: CircleAlert,
    className: 'border-danger/25 bg-surface text-ink',
    iconClassName: 'text-danger bg-danger/10',
  },
}

function makeId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([])
  const timersRef = useRef(new Map())
  const buttonsRef = useRef(new Map())

  const removeToast = useCallback((id, moveFocus = false) => {
    const timer = timersRef.current.get(id)
    if (timer) {
      window.clearTimeout(timer)
      timersRef.current.delete(id)
    }

    setToasts((current) => {
      const index = current.findIndex((toast) => toast.id === id)
      if (index === -1) return current

      if (moveFocus) {
        const active = document.activeElement
        const activeWasThisToast = active === buttonsRef.current.get(id)
        if (activeWasThisToast) {
          const next = current[index + 1] || current[index - 1]
          const nextButton = next ? buttonsRef.current.get(next.id) : null
          if (nextButton) {
            nextButton.focus()
          } else if (active instanceof HTMLElement) {
            active.blur()
          }
        }
      }

      return current.filter((toast) => toast.id !== id)
    })
    buttonsRef.current.delete(id)
  }, [])

  const scheduleDismiss = useCallback((toast) => {
    if (toast.duration <= 0) return
    const existing = timersRef.current.get(toast.id)
    if (existing) window.clearTimeout(existing)
    const timer = window.setTimeout(() => removeToast(toast.id), toast.duration)
    timersRef.current.set(toast.id, timer)
  }, [removeToast])

  const showToast = useCallback((message, options = {}) => {
    const variant = VARIANTS[options.variant] ? options.variant : 'info'
    const toast = {
      id: makeId(),
      message: String(message || '').trim(),
      variant,
      duration: options.duration ?? (variant === 'error' ? 6000 : 4000),
    }
    if (!toast.message) return null

    setToasts((current) => {
      const withoutDuplicate = current.filter(
        (item) => !(item.message === toast.message && item.variant === toast.variant),
      )
      return [...withoutDuplicate, toast].slice(-3)
    })
    scheduleDismiss(toast)
    return toast.id
  }, [scheduleDismiss])

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      for (const timer of timers.values()) window.clearTimeout(timer)
      timers.clear()
    }
  }, [])

  const api = useMemo(() => ({
    showToast,
    success: (message, options) => showToast(message, { ...options, variant: 'success' }),
    info: (message, options) => showToast(message, { ...options, variant: 'info' }),
    warning: (message, options) => showToast(message, { ...options, variant: 'warning' }),
    error: (message, options) => showToast(message, { ...options, variant: 'error' }),
    dismiss: removeToast,
  }), [removeToast, showToast])

  const politeMessages = toasts.filter((toast) => toast.variant !== 'error')
  const assertiveMessages = toasts.filter((toast) => toast.variant === 'error')

  return (
    <ToastContext.Provider value={api}>
      {children}
      {typeof document !== 'undefined' &&
        createPortal(
          <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[70] px-4 pb-[calc(env(safe-area-inset-bottom)+1rem)] sm:inset-x-auto sm:right-4 sm:top-4 sm:bottom-auto sm:w-full sm:max-w-sm sm:px-0 sm:pb-0">
            <div
              role="region"
              aria-label="Notifications"
              aria-live="off"
              className="flex flex-col gap-2"
            >
              <div className="sr-only" aria-live="polite" aria-atomic="true">
                {politeMessages.map((toast) => (
                  <p key={toast.id}>{toast.message}</p>
                ))}
              </div>
              <div className="sr-only" aria-live="assertive" aria-atomic="true">
                {assertiveMessages.map((toast) => (
                  <p key={toast.id}>{toast.message}</p>
                ))}
              </div>

              {toasts.map((toast) => {
                const config = VARIANTS[toast.variant]
                const Icon = config.icon
                return (
                  <div
                    key={toast.id}
                    className={cn(
                      'pointer-events-auto flex w-full items-start gap-3 rounded-card border p-3 shadow-popover',
                      'motion-safe:animate-fade-rise motion-reduce:animate-none',
                      config.className,
                    )}
                  >
                    <span
                      className={cn(
                        'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
                        config.iconClassName,
                      )}
                    >
                      <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <p className="min-w-0 flex-1 pt-1 text-sm leading-relaxed break-words text-ink">
                      {toast.message}
                    </p>
                    <button
                      ref={(node) => {
                        if (node) buttonsRef.current.set(toast.id, node)
                        else buttonsRef.current.delete(toast.id)
                      }}
                      type="button"
                      onClick={() => removeToast(toast.id, true)}
                      className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-input text-muted transition-colors duration-150 hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      aria-label={`Dismiss ${config.label.toLowerCase()} notification`}
                    >
                      <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    </button>
                  </div>
                )
              })}
            </div>
          </div>,
          document.body,
        )}
    </ToastContext.Provider>
  )
}

export { ToastProvider }
