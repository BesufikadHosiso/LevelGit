import { X } from 'lucide-react'
import { cn } from '../../lib/utils'

const Pill = ({ children, selected = false, onClick, onRemove, className = '' }) => {
  const base = cn(
    'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-xs leading-4 transition-colors duration-150 ease-standard',
    selected
      ? 'border-indigo/30 bg-indigo-soft text-indigo'
      : 'border-border bg-surface-2 text-ink',
    onClick && 'cursor-pointer hover:border-border-strong',
    className,
  )

  const content = (
    <>
      <span>{children}</span>
      {onRemove && (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation()
            onRemove()
          }}
          className="ml-0.5 rounded-full p-0.5 text-muted hover:bg-border hover:text-ink"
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
