import { Check, ChevronDown, ExternalLink, GitCommitHorizontal } from 'lucide-react'
import { displayStepNumber } from '../../../features/paths/stepOrder'

/** One timeline row: separate handle (Phase D), checkbox, and open-area targets. */
const StepRow = ({
  step,
  index,
  state = 'later',
  isOpen = false,
  saving = false,
  handleSlot = null,
  onToggle,
  onOpen,
  children,
}) => {
  const isDone = Boolean(step.done)
  const isNext = state === 'next'
  const isDragging = state === 'dragging'
  const number = displayStepNumber(index)
  const toggleLabel = `Step ${number}: mark "${step.title}" as ${isDone ? 'not done' : 'done'}`

  return (
    <div
      aria-busy={saving || undefined}
      className={`relative rounded-card border px-2 py-1.5 transition-[box-shadow,border-color,background-color] duration-150 ease-standard ${
        isDragging
          ? 'z-30 border-border-strong bg-surface shadow-popover'
          : isOpen
            ? 'border-border bg-surface'
            : 'border-transparent'
      }`}
    >
      <div className="flex items-start gap-2">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center">
          {handleSlot}
        </div>

        <button
          type="button"
          role="checkbox"
          aria-checked={isDone}
          aria-label={toggleLabel}
          disabled={saving}
          onClick={onToggle}
          className="relative z-10 inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-wait"
        >
          <span
            className={`grid place-items-center rounded-full border-2 motion-safe:transition-[width,height,border-color,background-color] duration-200 ${
              isDone
                ? 'h-8 w-8 border-moss bg-moss-soft text-moss'
                : isNext
                  ? 'h-9 w-9 border-accent bg-accent-soft text-accent'
                  : 'h-8 w-8 border-border-strong bg-surface text-muted'
            }`}
          >
            {isDone ? (
              <Check className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
            ) : (
              <span className="font-mono text-sm font-medium tabular-nums">{number}</span>
            )}
          </span>
        </button>

        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={onOpen}
            aria-expanded={isOpen}
            aria-label={`${isOpen ? 'Close' : 'Open'} step ${number}: ${step.title}`}
            className="flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-input px-1 text-left transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span
              className={`min-w-0 flex-1 text-sm leading-relaxed ${
                isDone ? 'text-muted line-through decoration-faint' : 'font-medium text-ink'
              }`}
            >
              {step.title}
            </span>
            {isNext && (
              <span className="shrink-0 text-xs font-medium text-accent">Up next</span>
            )}
            {step.resource_url && (
              <ExternalLink className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
            )}
            {step.commit_id && (
              <GitCommitHorizontal className="h-4 w-4 shrink-0 text-moss" aria-hidden="true" />
            )}
            <ChevronDown
              className={`h-4 w-4 shrink-0 text-muted motion-safe:transition-transform duration-200 ${
                isOpen ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>
          {isOpen && <div className="px-1 pt-1 pb-2">{children}</div>}
        </div>
      </div>
    </div>
  )
}

export default StepRow
