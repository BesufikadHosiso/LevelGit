import { useEffect, useRef } from 'react'
import { Search, X } from 'lucide-react'
import { DATE_RANGE_OPTIONS } from '../../lib/commits'

const CommitsSearchSheet = ({ open, onClose, search, onSearchChange, skillId, onSkillChange, dateRange, onDateRangeChange, dayKey, onDayClear, skillOptions, skillsLoading, onClear, hasFilters, matchLabel }) => {
  const dialogRef = useRef(null)
  const inputRef = useRef(null)
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) { dialog.showModal(); inputRef.current?.focus() }
    else if (!open && dialog.open) dialog.close()
  }, [open])
  useEffect(() => {
    const media = window.matchMedia('(min-width: 1024px)')
    const change = (event) => { if (event.matches) onClose() }
    media.addEventListener('change', change)
    return () => media.removeEventListener('change', change)
  }, [onClose])
  const selectClass = "mt-1 h-11 w-full rounded-input border border-border bg-surface px-3 text-sm text-ink focus-visible:outline-2 focus-visible:outline-accent"
  return (
    <dialog ref={dialogRef} onClose={onClose} closedby="any" aria-label="Search and filter commits" className="fixed inset-x-0 bottom-0 m-0 max-h-[88dvh] w-full max-w-none bg-transparent p-0 text-ink backdrop:bg-scrim lg:hidden">
      <div className="flex max-h-[88dvh] flex-col overflow-hidden rounded-t-modal border border-border bg-surface shadow-popover">
        <div className="flex items-center gap-2 border-b border-border p-3">
          <div className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-input border border-border bg-surface-2 px-3">
            <Search className="h-4 w-4 text-muted"/>
            <input ref={inputRef} type="search" value={search} onChange={(event) => onSearchChange(event.target.value)} placeholder="Search commits…" aria-label="Search commits" className="min-w-0 flex-1 bg-transparent text-base outline-none"/>
            {search && <button type="button" aria-label="Clear search" onClick={() => onSearchChange('')} className="inline-flex h-9 w-9 items-center justify-center"><X className="h-4 w-4"/></button>}
          </div>
          <button type="button" onClick={onClose} aria-label="Close filters" className="inline-flex h-11 w-11 items-center justify-center rounded-input text-muted hover:bg-surface-2"><X className="h-5 w-5"/></button>
        </div>
        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4">
          <label className="block text-xs font-semibold text-muted">Skill
            <select value={skillId} onChange={(event) => onSkillChange(event.target.value)} disabled={skillsLoading} className={selectClass}>
              {skillOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </label>
          <label className="block text-xs font-semibold text-muted">Date range
            <select value={dateRange} onChange={(event) => { onDayClear?.(); onDateRangeChange(event.target.value) }} className={selectClass}>
              {DATE_RANGE_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </label>
          {dayKey && <div className="flex items-center justify-between text-sm text-muted">A day is selected<button type="button" onClick={onDayClear} className="underline underline-offset-4">Clear day</button></div>}
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-border p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <p className="min-w-0 truncate text-xs text-muted" aria-live="polite">{matchLabel}</p>
          <div className="flex shrink-0 items-center gap-2">
            {hasFilters && <button type="button" onClick={onClear} className="min-h-10 px-2 text-xs text-muted underline underline-offset-4">Clear filters</button>}
            <button type="button" onClick={onClose} className="min-h-10 rounded-input bg-ink px-4 text-xs font-semibold text-bg">Close</button>
          </div>
        </div>
      </div>
    </dialog>
  )
}
export default CommitsSearchSheet
