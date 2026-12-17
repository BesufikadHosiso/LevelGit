import { X } from 'lucide-react'
import { cn } from '../../lib/utils'

const Pill = ({ children, selected = false, onClick, onRemove, className = '' }) => {
  const base = cn(
    'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs leading-4 font-medium transition-[background-color,border-color,color,scale] duration-150 ease-standard',
    selected
      ? 'border-indigo/30 bg-indigo-soft text-indigo'
      : 'border-border bg-surface-2 text-ink',
    onClick &&
      'cursor-pointer hover:border-border-strong motion-safe:active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
    className,
  )

  const content = (
    <>
      <span>{children}</span>
      {onRemove && (
        <button
          type="button"
          data-compact
          onClick={(event) => {
            event.stopPropagation()
            onRemove()
          }}
          className="ml-0.5 inline-flex h-4 w-4 items-center justify-center rounded-full text-muted transition-colors hover:bg-border hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
          aria-label={`Remove ${typeof children === 'string' ? children : 'tag'}`}
        >
          <X className="h-3 w-3" aria-hidden="true" />
        </button>
      )}
    </>
  )

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={base} aria-pressed={selected}>
        {content}
      </button>
    )
  }

  return <span className={base}>{content}</span>
}

export default Pill
