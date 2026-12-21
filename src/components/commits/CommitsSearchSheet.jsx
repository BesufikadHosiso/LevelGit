import { useEffect, useRef } from 'react'
import { RotateCcw, Search, X } from 'lucide-react'
import Button from '../ui/Button'
import { DATE_RANGE_OPTIONS } from '../../lib/commits'
import { FilterGroup, OptionChip } from './filterChips'

/**
 * Mobile search: a top sheet (native dialog) so opening search never reflows
 * the commit list. Filters apply live; closing returns to the filtered page.
 */
const CommitsSearchSheet = ({
  open,
  onClose,
  search,
  onSearchChange,
  skillId,
  onSkillChange,
  dateRange,
  onDateRangeChange,
  skillOptions,
  skillsLoading,
  onClear,
  hasFilters,
  matchLabel,
}) => {
  const dialogRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return undefined

    if (open && !dialog.open) {
      dialog.showModal()
      inputRef.current?.focus()
    } else if (!open && dialog.open) {
      dialog.close()
    }
    return undefined
  }, [open])

  // A modal dialog left open while switching to desktop would trap focus
  // behind a hidden sheet, so close it when the desktop layout takes over.
  useEffect(() => {
    const query = window.matchMedia('(min-width: 1024px)')
    const handleChange = (event) => {
      if (event.matches) onClose()
    }
    query.addEventListener('change', handleChange)
    return () => query.removeEventListener('change', handleChange)
  }, [onClose])

  // Light dismiss fallback for browsers without `closedby`.
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return undefined
    if (typeof HTMLDialogElement !== 'undefined' && 'closedBy' in HTMLDialogElement.prototype) {
      return undefined
    }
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
        onClose()
      }
    }
    dialog.addEventListener('pointerdown', handlePointerDown)
    dialog.addEventListener('pointerup', handlePointerUp)
    return () => {
      dialog.removeEventListener('pointerdown', handlePointerDown)
      dialog.removeEventListener('pointerup', handlePointerUp)
    }
  }, [onClose])

  const skillChips = skillOptions.filter((option) => option.value)

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      closedby="any"
      aria-label="Search and filter commits"
      className="m-0 w-full max-w-none bg-transparent p-0 text-ink backdrop:bg-scrim backdrop:backdrop-blur-sm lg:hidden"
    >
      <div className="flex max-h-[min(85dvh,44rem)] w-full flex-col overflow-hidden rounded-b-modal border border-t-0 border-border bg-surface shadow-popover">
        <div className="flex items-center gap-2 border-b border-border p-3">
          <div className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full border border-border bg-surface-2 px-4 transition-colors focus-within:border-border-strong">
            <Search className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
            <input
              ref={inputRef}
              type="search"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search commits…"
              aria-label="Search commits"
              autoComplete="off"
              enterKeyHint="search"
              className="h-full min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-faint [&::-webkit-search-cancel-button]:hidden"
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  onSearchChange('')
                  inputRef.current?.focus()
                }}
                aria-label="Clear search"
                className="-mr-1.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain p-4">
          <FilterGroup label="Skill">
            {skillsLoading ? (
              <p className="text-xs text-muted">Loading skills…</p>
            ) : skillChips.length === 0 ? (
              <p className="text-xs text-muted">No skills yet. Tag a commit to create one.</p>
            ) : (
              skillChips.map((option) => (
                <OptionChip
                  key={option.value}
                  label={option.label}
                  selected={skillId === option.value}
                  onClick={() => onSkillChange(skillId === option.value ? '' : option.value)}
                />
              ))
            )}
          </FilterGroup>

          <FilterGroup label="When">
            {DATE_RANGE_OPTIONS.map((option) => (
              <OptionChip
                key={option.value}
                label={option.label}
                selected={dateRange === option.value}
                onClick={() => onDateRangeChange(option.value)}
              />
            ))}
          </FilterGroup>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-border p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <p className="min-w-0 truncate text-xs text-muted" aria-live="polite">
            {matchLabel}
          </p>
          <div className="flex shrink-0 items-center gap-2">
            {hasFilters && (
              <Button variant="ghost" size="sm" onClick={onClear}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Clear
              </Button>
            )}
            <Button size="sm" onClick={onClose}>
              Done
            </Button>
          </div>
        </div>
      </div>
    </dialog>
  )
}

export default CommitsSearchSheet
