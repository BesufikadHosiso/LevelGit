import { useEffect, useId, useRef } from 'react'
import { X } from 'lucide-react'

const SIZES = {
  md: 'max-w-lg',
  lg: 'max-w-4xl',
}

/** Sheet on phones (above the tab bar), centered dialog from sm up. */
const SHEET_POSITION =
  'mt-auto mb-[calc(4rem+env(safe-area-inset-bottom))] w-full max-w-none sm:m-auto sm:mb-0 sm:w-[calc(100%-2rem)] sm:max-w-lg'

/**
 * Native dialog for focused form flows. The browser handles modal state,
 * focus containment, Esc dismissal, and focus return to the trigger.
 */
const FormDialog = ({
  isOpen,
  onClose,
  title,
  description,
  children,
  size = 'md',
  sheetOnMobile = false,
}) => {
  const dialogRef = useRef(null)
  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return undefined

    if (isOpen && !dialog.open) {
      dialog.showModal()
      dialog.querySelector('[data-autofocus]')?.focus()
    } else if (!isOpen && dialog.open) {
      dialog.close()
    }
    return undefined
  }, [isOpen])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return undefined

    const supportsClosedBy =
      typeof HTMLDialogElement !== 'undefined' &&
      'closedBy' in HTMLDialogElement.prototype
    if (supportsClosedBy) return undefined

    const isOutside = (event) => {
      const rect = dialog.getBoundingClientRect()
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      )
    }
    let pressedOutside = false
    const handlePointerDown = (event) => {
      pressedOutside = isOutside(event)
    }
    const handlePointerUp = (event) => {
      if (pressedOutside && isOutside(event)) {
        pressedOutside = false
        onClose?.()
      }
    }

    dialog.addEventListener('pointerdown', handlePointerDown)
    dialog.addEventListener('pointerup', handlePointerUp)
    return () => {
      dialog.removeEventListener('pointerdown', handlePointerDown)
      dialog.removeEventListener('pointerup', handlePointerUp)
    }
  }, [onClose])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      closedby="any"
      onClose={onClose}
      className={`m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] border border-border bg-transparent p-0 text-ink backdrop:bg-scrim backdrop:backdrop-blur-sm ${
        sheetOnMobile ? SHEET_POSITION : SIZES[size] ?? SIZES.md
      }`}
    >
      <div
        className={`flex max-h-[calc(100dvh-4.5rem-env(safe-area-inset-bottom))] flex-col overflow-hidden rounded-modal border border-border bg-surface shadow-popover sm:max-h-[calc(100dvh-2rem)] ${
          sheetOnMobile ? 'rounded-b-none sm:rounded-modal' : ''
        }`}
      >
        <header className="flex items-start justify-between gap-3 border-b border-border px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h1 id={titleId} className="text-lg font-semibold tracking-tight text-ink">
              {title}
            </h1>
            {description && (
              <p id={descriptionId} className="mt-1 text-sm leading-relaxed text-muted">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-mt-1 -mr-1 inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-input text-muted transition-colors hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6">
          {children}
        </div>
      </div>
    </dialog>
  )
}

export default FormDialog
