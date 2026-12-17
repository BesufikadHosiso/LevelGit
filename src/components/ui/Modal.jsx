import { useCallback, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { AlertTriangle, Info, X } from 'lucide-react'
import Button from './Button'

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

const Modal = ({
  isOpen,
  onClose,
  title,
  children,
  variant = 'info',
  confirmText = 'Confirm',
  onConfirm,
  confirmDisabled = false,
  showCancel = true,
}) => {
  const panelRef = useRef(null)
  const previouslyFocused = useRef(null)

  const handleKeyDown = useCallback(
    (event) => {
      if (event.key === 'Escape') {
        onClose?.()
        return
      }
      if (event.key !== 'Tab' || !panelRef.current) return
      const focusable = Array.from(panelRef.current.querySelectorAll(FOCUSABLE))
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    },
    [onClose],
  )

  useEffect(() => {
    if (!isOpen) return undefined
    previouslyFocused.current = document.activeElement
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const focusTimer = window.setTimeout(() => {
      const target = panelRef.current?.querySelector(FOCUSABLE)
      ;(target || panelRef.current)?.focus()
    }, 0)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.clearTimeout(focusTimer)
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = originalOverflow
      if (previouslyFocused.current instanceof HTMLElement) {
        previouslyFocused.current.focus()
      }
    }
  }, [isOpen, handleKeyDown])

  if (!isOpen) return null

  const isWarning = variant === 'warning'

  return createPortal(
    <div className="fixed inset-0 z-50 isolate flex items-end justify-center p-4 sm:items-center">
      <div
        className="absolute inset-0 bg-scrim backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={typeof title === 'string' ? title : undefined}
        tabIndex={-1}
        className="animate-fade-rise relative w-full max-w-md rounded-modal border border-border bg-surface p-6 text-ink shadow-popover outline-none"
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {isWarning ? (
              <AlertTriangle className="h-5 w-5 text-danger" aria-hidden="true" />
            ) : (
              <Info className="h-5 w-5 text-accent" aria-hidden="true" />
            )}
            <h2 className="text-lg font-semibold tracking-tight text-ink">{title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="-mr-1 -mt-1 cursor-pointer rounded-input p-1.5 text-muted transition-colors hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <div className="mb-6 text-sm leading-relaxed text-muted">{children}</div>
        <div className="mt-8 flex gap-3">
          {showCancel && (
            <Button variant="secondary" onClick={onClose} fullWidth>
              Cancel
            </Button>
          )}
          <Button
            variant={isWarning ? 'danger' : 'primary'}
            onClick={() => {
              onConfirm?.()
              onClose?.()
            }}
            disabled={confirmDisabled}
            fullWidth
          >
            {confirmText}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

export default Modal
