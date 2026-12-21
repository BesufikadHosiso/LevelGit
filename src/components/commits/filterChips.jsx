import { X } from 'lucide-react'
import { cn } from '../../lib/utils'

/** Toggle chip for an available filter value. */
export function OptionChip({ label, selected, onClick }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        'inline-flex min-h-9 items-center rounded-full border px-3.5 text-xs font-medium transition-colors duration-150',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
        selected
          ? 'border-ink bg-ink text-bg'
          : 'border-border bg-surface text-muted hover:border-border-strong hover:text-ink',
      )}
    >
      {label}
    </button>
  )
}

/** Removable chip summarizing an active filter. */
export function ActiveFilterChip({ label, onRemove }) {
  return (
    <button
      type="button"
      onClick={onRemove}
      aria-label={`Remove filter: ${label}`}
      className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-border bg-surface-2 px-3 text-xs font-medium text-ink transition-colors duration-150 hover:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <span className="max-w-40 truncate">{label}</span>
      <X className="h-3.5 w-3.5 shrink-0 text-muted" aria-hidden="true" />
    </button>
  )
}

export function FilterGroup({ label, children }) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-medium text-muted">{label}</p>
      <div className="mt-2 flex flex-wrap gap-2">{children}</div>
    </div>
  )
}
