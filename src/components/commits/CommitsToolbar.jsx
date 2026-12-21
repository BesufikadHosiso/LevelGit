import { useEffect, useId, useRef, useState } from 'react'
import { RotateCcw, Search, X } from 'lucide-react'
import { DATE_RANGE_OPTIONS } from '../../lib/commits'
import { ActiveFilterChip, FilterGroup, OptionChip } from './filterChips'

/**
 * Desktop search bar: a Pinterest-style pill that reveals skill and date
 * chips on focus. Mobile uses CommitsSearchSheet instead.
 */
const CommitsToolbar = ({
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
}) => {
  const panelId = useId()
  const rootRef = useRef(null)
  const inputRef = useRef(null)
  const [panelOpen, setPanelOpen] = useState(false)

  useEffect(() => {
    if (!panelOpen) return undefined
    const handlePointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) setPanelOpen(false)
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setPanelOpen(false)
    }
    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [panelOpen])

  // "/" focuses search from anywhere on the page, like docs and issue trackers.
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return
      const target = event.target
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
      ) {
        return
      }
      event.preventDefault()
      inputRef.current?.focus()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const skillChips = skillOptions.filter((option) => option.value)
  const skillLabel = skillChips.find((option) => option.value === skillId)?.label
  const dateLabel = DATE_RANGE_OPTIONS.find((option) => option.value === dateRange)?.label

  return (
    <div ref={rootRef} className="relative hidden lg:block">
      <search>
        <div className="flex h-12 items-center gap-2.5 rounded-full border border-border bg-surface px-4 transition-[border-color,box-shadow] duration-150 focus-within:border-border-strong focus-within:shadow-popover">
          <Search className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            onFocus={() => setPanelOpen(true)}
            placeholder="Search commits by title, insight, or what you built…"
            aria-label="Search commits"
            aria-expanded={panelOpen}
            aria-controls={panelId}
            autoComplete="off"
            enterKeyHint="search"
            className="h-full min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-faint [&::-webkit-search-cancel-button]:hidden"
          />
          {search ? (
            <button
              type="button"
              onClick={() => {
                onSearchChange('')
                inputRef.current?.focus()
              }}
              aria-label="Clear search"
              className="-mr-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <kbd
              className="hidden shrink-0 rounded-md border border-border bg-surface-2 px-1.5 py-0.5 font-mono text-[11px] text-muted xl:inline-block"
              aria-hidden="true"
            >
              /
            </kbd>
          )}
        </div>

        {panelOpen && (
          <div
            id={panelId}
            className="absolute inset-x-0 top-full z-20 mt-2 space-y-4 rounded-card border border-border bg-surface p-4 shadow-popover"
          >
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

            {hasFilters && (
              <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
                <p className="text-xs text-muted">Filters apply instantly.</p>
                <button
                  type="button"
                  onClick={onClear}
                  className="inline-flex min-h-8 items-center gap-1.5 rounded-full px-2 text-xs font-medium text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Clear all
                </button>
              </div>
            )}
          </div>
        )}
      </search>

      {hasFilters && (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted">Active:</span>
          {skillId && skillLabel && (
            <ActiveFilterChip label={skillLabel} onRemove={() => onSkillChange('')} />
          )}
          {dateRange !== 'all' && dateLabel && (
            <ActiveFilterChip label={dateLabel} onRemove={() => onDateRangeChange('all')} />
          )}
          <button
            type="button"
            onClick={onClear}
            className="inline-flex min-h-8 items-center rounded-full px-2 text-xs font-medium text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Clear all
          </button>
        </div>
      )}
    </div>
  )
}

export default CommitsToolbar
