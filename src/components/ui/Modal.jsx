import { useCallback, useEffect, useId, useRef } from 'react'
import { AlertTriangle, Info, X } from 'lucide-react'
import Button from './Button'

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
  const dialogRef = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return undefined

    if (isOpen && !dialog.open) {
      dialog.showModal()
      const originalOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'
      return () => {
        document.body.style.overflow = originalOverflow
        if (dialog.open) dialog.close()
      }
    }

    if (!isOpen && dialog.open) dialog.close()
    return undefined
  }, [isOpen])

  const requestClose = useCallback(() => {
    onClose?.()
  }, [onClose])

  const handleCancel = (event) => {
    event.preventDefault()
    requestClose()
  }

  const handleBackdropClick = (event) => {
    if (event.target === dialogRef.current) requestClose()
  }

  const isWarning = variant === 'warning'

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={typeof title === 'string' ? titleId : undefined}
      onCancel={handleCancel}
      onClick={handleBackdropClick}
      className="m-auto w-[calc(100%-2rem)] max-w-md bg-transparent p-0 text-ink backdrop:bg-scrim backdrop:backdrop-blur-sm"
    >
      <div className="rounded-modal border border-border bg-surface p-6 text-ink shadow-popover">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            {isWarning ? (
              <AlertTriangle className="h-5 w-5 shrink-0 text-danger" aria-hidden="true" />
            ) : (
              <Info className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
            )}
            <h2
              id={typeof title === 'string' ? titleId : undefined}
              className="text-lg font-semibold tracking-tight text-ink"
            >
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={requestClose}
            aria-label="Close modal"
            className="-mt-1 -mr-1 inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-input text-muted transition-colors hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <div className="mb-6 text-sm leading-relaxed text-muted">{children}</div>
        <div className="mt-8 flex gap-3">
          {showCancel && (
            <Button variant="secondary" onClick={requestClose} fullWidth>
              Cancel
            </Button>
          )}
          <Button
            variant={isWarning ? 'danger' : 'primary'}
            onClick={() => {
              onConfirm?.()
              requestClose()
            }}
            disabled={confirmDisabled}
            fullWidth
          >
            {confirmText}
          </Button>
        </div>
      </div>
    </dialog>
  )
}

export default Modal
