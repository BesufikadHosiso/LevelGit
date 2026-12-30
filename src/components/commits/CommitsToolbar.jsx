import { useEffect, useId, useRef, useState } from 'react'
import { Search, X, ChevronDown } from 'lucide-react'
import { DATE_RANGE_OPTIONS } from '../../lib/commits'

function FilterPopover({ label, value, options, loading, onChange, emptyLabel }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const id = useId()
  useEffect(() => {
    if (!open) return undefined
    const outside = (event) => { if (!rootRef.current?.contains(event.target)) setOpen(false) }
    const key = (event) => { if (event.key === 'Escape') setOpen(false) }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', key)
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', key) }
  }, [open])
  const selected = options.find((option) => option.value === value)
  return (
    <div className="relative" ref={rootRef}>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)} className={`inline-flex min-h-10 items-center gap-2 rounded-input border px-3 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${value ? 'border-border-strong bg-surface-2 text-ink' : 'border-border bg-surface text-muted hover:text-ink'}`}>
        <span>{label}{value && selected ? `: ${selected.label}` : ''}</span>
        <ChevronDown className="h-3.5 w-3.5" aria-hidden="true"/>
      </button>
      {open && <div id={id} role="group" aria-label={label} className="absolute left-0 top-full z-30 mt-2 max-h-72 min-w-52 overflow-y-auto rounded-input border border-border bg-surface p-1 shadow-popover">
        {loading ? <p className="px-3 py-2 text-xs text-muted">Loading…</p> : options.length ? options.map((option) => (
          <button key={option.value} type="button" aria-pressed={value === option.value} onClick={() => { onChange(option.value); setOpen(false) }} className={`flex min-h-10 w-full items-center rounded-input px-3 text-left text-sm hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent ${value === option.value ? 'font-semibold text-ink' : 'text-muted'}`}>{option.label}</button>
        )) : <p className="px-3 py-2 text-xs text-muted">{emptyLabel}</p>}
      </div>}
    </div>
  )
}

const CommitsToolbar = ({ search, onSearchChange, skillId, onSkillChange, dateRange, onDateRangeChange, dayKey, onDayClear, skillOptions, skillsLoading, onClear, hasFilters }) => {
  const inputRef = useRef(null)
  useEffect(() => {
    const handler = (event) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return
      const target = event.target
      if (target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return
      event.preventDefault()
      inputRef.current?.focus()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])
  const activeSkill = skillOptions.find((item) => item.value === skillId)
  const activeDate = DATE_RANGE_OPTIONS.find((item) => item.value === dateRange)
  return (
    <div className="hidden items-center gap-2 lg:flex">
      <div className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-input border border-border bg-surface px-3 focus-within:border-border-strong">
        <Search className="h-4 w-4 shrink-0 text-faint" aria-hidden="true"/>
        <input ref={inputRef} type="search" value={search} onChange={(event) => onSearchChange(event.target.value)} placeholder="Search titles, insights, what you built…" aria-label="Search commits" autoComplete="off" className="h-full min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-faint [&::-webkit-search-cancel-button]:hidden"/>
        {search && <button type="button" onClick={() => onSearchChange('')} aria-label="Clear search" className="inline-flex h-8 w-8 items-center justify-center rounded-input text-muted hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent"><X className="h-4 w-4"/></button>}
        {!search && <kbd className="hidden text-[10px] text-faint xl:block">/</kbd>}
      </div>
      <FilterPopover label="Skill" value={skillId} options={skillOptions} loading={skillsLoading} onChange={onSkillChange} emptyLabel="No skills yet"/>
      <FilterPopover label="Date" value={dateRange} options={DATE_RANGE_OPTIONS} onChange={(value) => { onDayClear?.(); onDateRangeChange(value) }}/>
      {hasFilters && <div className="flex min-w-0 items-center gap-1">
        {skillId && activeSkill && <button type="button" onClick={() => onSkillChange('')} className="inline-flex min-h-9 max-w-36 items-center gap-1 rounded-input bg-surface-2 px-2 text-xs text-muted hover:text-ink"><span className="truncate">{activeSkill.label}</span><X className="h-3 w-3"/></button>}
        {dateRange !== 'all' && activeDate && <button type="button" onClick={() => onDateRangeChange('all')} className="inline-flex min-h-9 items-center gap-1 rounded-input bg-surface-2 px-2 text-xs text-muted hover:text-ink">{activeDate.label}<X className="h-3 w-3"/></button>}
        {dayKey && <button type="button" onClick={onDayClear} className="inline-flex min-h-9 items-center gap-1 rounded-input bg-surface-2 px-2 text-xs text-muted hover:text-ink">Selected day<X className="h-3 w-3"/></button>}
        <button type="button" onClick={onClear} className="min-h-9 whitespace-nowrap px-2 text-xs text-muted underline underline-offset-4 hover:text-ink">Clear filters</button>
      </div>}
    </div>
  )
}
export default CommitsToolbar
