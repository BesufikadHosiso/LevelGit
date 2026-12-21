import { useEffect, useId, useRef, useState } from 'react'
import { Filter, RotateCcw, Search, X } from 'lucide-react'
import Button from '../ui/Button'
import Card from '../ui/Card'
import Input from '../ui/Input'
import Select from '../ui/Select'
import { DATE_RANGE_OPTIONS } from '../../lib/commits'
import { cn } from '../../lib/utils'

function FilterChip({ label, onRemove }) {
  return (
    <button
      type="button"
      onClick={onRemove}
      className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-border bg-surface-2 px-3 text-xs font-medium text-ink transition-colors duration-150 hover:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      aria-label={`Remove filter: ${label}`}
    >
      <span className="max-w-40 truncate">{label}</span>
      <X className="h-3.5 w-3.5 shrink-0 text-muted" aria-hidden="true" />
    </button>
  )
}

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
  const searchFieldId = useId()
  const filtersId = useId()
  const searchInputRef = useRef(null)
  const triggerRef = useRef(null)
  const filtersButtonRef = useRef(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const activeFilterCount =
    (search.trim() ? 1 : 0) + (skillId ? 1 : 0) + (dateRange !== 'all' ? 1 : 0)
  const skillLabel = skillOptions.find((option) => option.value === skillId)?.label
  const dateLabel = DATE_RANGE_OPTIONS.find((option) => option.value === dateRange)?.label

  useEffect(() => {
    if (mobileOpen) searchInputRef.current?.focus()
  }, [mobileOpen])

  const closePanels = () => {
    if (mobileOpen) {
      setMobileOpen(false)
      triggerRef.current?.focus()
      return
    }
    if (filtersOpen) {
      setFiltersOpen(false)
      filtersButtonRef.current?.focus()
    }
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.stopPropagation()
      closePanels()
    }
  }

  // Each state maps to at most one display utility per breakpoint, avoiding
  // Tailwind class-order conflicts.
  const filtersPanelClass = mobileOpen
    ? filtersOpen
      ? 'grid'
      : 'grid lg:hidden'
    : filtersOpen
      ? 'hidden lg:grid'
      : 'hidden'

  return (
    <Card className="p-3 sm:p-4">
      <search>
        <form
          role="search"
          aria-label="Search and filter commits"
          onSubmit={(event) => event.preventDefault()}
          onKeyDown={handleKeyDown}
        >
          <div className="flex flex-wrap items-center gap-2">
            <Button
              ref={triggerRef}
              variant="secondary"
              className="inline-flex lg:hidden"
              aria-expanded={mobileOpen}
              aria-controls={`${searchFieldId} ${filtersId}`}
              onClick={() => setMobileOpen((open) => !open)}
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              {mobileOpen ? 'Close search' : 'Search'}
              {activeFilterCount > 0 && (
                <span className="ml-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[11px] font-semibold text-on-accent tabular-nums">
                  {activeFilterCount}
                </span>
              )}
            </Button>

            <div
              id={searchFieldId}
              className={cn('w-full min-w-0 lg:block lg:flex-1', mobileOpen ? 'block' : 'hidden')}
            >
              <Input
                ref={searchInputRef}
                label="Search"
                type="search"
                placeholder="Title, insight, or what you built"
                value={search}
                onChange={(event) => onSearchChange(event.target.value)}
                autoComplete="off"
                enterKeyHint="search"
              />
            </div>

            <Button
              ref={filtersButtonRef}
              variant="secondary"
              className="hidden lg:inline-flex"
              aria-expanded={filtersOpen}
              aria-controls={filtersId}
              onClick={() => setFiltersOpen((open) => !open)}
            >
              <Filter className="h-4 w-4" aria-hidden="true" />
              Filters
              {activeFilterCount > 0 && (
                <span className="ml-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[11px] font-semibold text-on-accent tabular-nums">
                  {activeFilterCount}
                </span>
              )}
            </Button>
          </div>

          <div
            id={filtersId}
            className={cn(
              'mt-3 gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] lg:items-end',
              filtersPanelClass,
            )}
          >
            <Select
              label="Skill"
              options={skillOptions}
              value={skillId}
              onChange={(event) => onSkillChange(event.target.value)}
              disabled={skillsLoading}
            />
            <Select
              label="Date"
              options={DATE_RANGE_OPTIONS}
              value={dateRange}
              onChange={(event) => onDateRangeChange(event.target.value)}
            />
            <Button
              type="button"
              variant="ghost"
              onClick={onClear}
              disabled={!hasFilters}
              className="w-full justify-center sm:col-span-2 lg:col-span-1 lg:w-auto"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Clear
            </Button>
          </div>

          {hasFilters && (
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-3">
              <span className="text-xs text-muted">Active:</span>
              {search.trim() && (
                <FilterChip label={`“${search.trim()}”`} onRemove={() => onSearchChange('')} />
              )}
              {skillId && skillLabel && (
                <FilterChip label={skillLabel} onRemove={() => onSkillChange('')} />
              )}
              {dateRange !== 'all' && dateLabel && (
                <FilterChip label={dateLabel} onRemove={() => onDateRangeChange('all')} />
              )}
              <button
                type="button"
                onClick={onClear}
                className="ml-auto inline-flex min-h-8 items-center rounded-full px-2 text-xs font-medium text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Clear all
              </button>
            </div>
          )}
        </form>
      </search>
    </Card>
  )
}

export default CommitsToolbar
