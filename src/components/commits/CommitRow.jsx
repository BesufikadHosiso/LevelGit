import { useEffect, useRef, useState } from 'react'
import { Edit2, MoreHorizontal, Trash2 } from 'lucide-react'
import { cn } from '../../lib/utils'
import { formatCommitTimestamp, formatDuration } from '../../lib/dates'

function prettyUrl(value) {
  return String(value || '').replace(/^https?:\/\//, '').replace(/\/$/, '')
}

const CommitRow = ({ commit, timeZone = 'UTC', onEdit, onDelete, isHighlighted = false }) => {
  const [expanded, setExpanded] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)
  const triggerRef = useRef(null)
  const firstItemRef = useRef(null)
  const timestamp = formatCommitTimestamp(commit.committed_at, timeZone)
  const duration = formatDuration(commit.duration_minutes)
  const skills = commit.skills ?? []
  const showActions = !commit._optimistic && (onEdit || onDelete)

  useEffect(() => {
    if (!menuOpen) return undefined
    firstItemRef.current?.focus()
    const onPointerDown = (event) => {
      if (!menuRef.current?.contains(event.target)) setMenuOpen(false)
    }
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        triggerRef.current?.focus()
      }
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        const items = [...(menuRef.current?.querySelectorAll('[role="menuitem"]') || [])]
        if (!items.length) return
        event.preventDefault()
        const index = items.indexOf(document.activeElement)
        const next = event.key === 'ArrowDown'
          ? (index + 1) % items.length
          : (index - 1 + items.length) % items.length
        items[next].focus()
      }
      if (event.key === 'Home' || event.key === 'End') {
        const items = [...(menuRef.current?.querySelectorAll('[role="menuitem"]') || [])]
        event.preventDefault()
        ;(event.key === 'Home' ? items[0] : items.at(-1))?.focus()
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen])

  return (
    <article id={`commit-${commit.id}`} className={cn('group relative scroll-mt-24 border-b border-border px-2 py-3 transition-colors hover:bg-surface-2/55 focus-within:bg-surface-2/55', isHighlighted && 'bg-accent/10 ring-1 ring-inset ring-accent/40', commit._optimistic && 'opacity-60')}>
      <div className="flex min-w-0 items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            aria-expanded={expanded}
            className="flex min-h-8 max-w-full items-start gap-2 text-left focus-visible:rounded-input"
          >
            <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-muted/60" aria-hidden="true" />
            <span className="line-clamp-2 text-[15px] font-semibold leading-5 tracking-[-0.01em] text-ink">{commit.title}</span>
          </button>
          {commit.insight && (
            <p className={cn('mt-1 pl-3.5 text-[13px] leading-[1.45] text-muted', !expanded && 'line-clamp-2')}>
              {commit.insight}
            </p>
          )}
          {expanded && commit.built && (
            <div className="mt-2 pl-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-faint">What I built</p>
              <p className="mt-1 whitespace-pre-wrap text-[13px] leading-relaxed text-muted">{commit.built}</p>
            </div>
          )}
          {expanded && commit.insight && (
            <button type="button" onClick={() => setExpanded(false)} className="ml-3.5 mt-2 min-h-8 text-xs text-muted underline underline-offset-4 hover:text-ink">Show less</button>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 pl-3.5 text-xs text-muted">
            {skills.length > 0 && <span>{skills.map((skill) => skill.name).join(', ')}</span>}
            {skills.length > 0 && (duration || timestamp.timeLabel || commit.energy) && <span aria-hidden="true">·</span>}
            {duration && <span>{duration}</span>}
            {duration && (timestamp.timeLabel || commit.energy) && <span aria-hidden="true">·</span>}
            <time dateTime={commit.committed_at}>{timestamp.timeLabel}</time>
            {commit.energy && <><span aria-hidden="true">·</span><span className="capitalize">{commit.energy} energy</span></>}
            {commit.short_hash && <span className="font-mono text-[11px] text-faint">{commit.short_hash}</span>}
            {commit._optimistic && <span className="text-faint">Saving…</span>}
            {!commit._optimistic && !commit.evidence_url && <span className="text-faint">No evidence</span>}
          </div>
        </div>
        <div className="flex shrink-0 items-start gap-1">
          {commit.evidence_url && (
            <a
              href={commit.evidence_url}
              target="_blank"
              rel="noopener noreferrer"
              title={commit.evidence_url}
              className="hidden min-h-9 items-center px-1 text-xs text-muted underline-offset-4 hover:text-ink hover:underline focus-visible:rounded-input sm:inline-flex [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-within:opacity-100"
            >
              {commit.evidence_label || prettyUrl(commit.evidence_url)}
            </a>
          )}
          {showActions && (
            <div className="relative" ref={menuRef}>
              <button
                ref={triggerRef}
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                aria-label={`Actions for commit ${commit.short_hash || commit.title}`}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                className="inline-flex h-9 w-9 items-center justify-center rounded-input text-muted opacity-100 transition-colors hover:bg-surface hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
              >
                <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
              </button>
              {menuOpen && (
                <div role="menu" aria-label="Commit actions" className="absolute right-0 top-full z-30 mt-1 min-w-36 rounded-input border border-border bg-surface p-1 shadow-popover">
                  {onEdit && <button ref={firstItemRef} type="button" role="menuitem" onClick={() => { setMenuOpen(false); onEdit() }} className="flex min-h-10 w-full items-center gap-2 rounded-input px-3 text-sm text-ink hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent"><Edit2 className="h-4 w-4" aria-hidden="true"/>Edit</button>}
                  {onDelete && <button ref={onEdit ? undefined : firstItemRef} type="button" role="menuitem" onClick={() => { setMenuOpen(false); onDelete() }} className="flex min-h-10 w-full items-center gap-2 rounded-input px-3 text-sm text-danger hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent"><Trash2 className="h-4 w-4" aria-hidden="true"/>Delete</button>}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      {commit.evidence_url && (
        <a href={commit.evidence_url} target="_blank" rel="noopener noreferrer" className="ml-3.5 mt-1 inline-flex min-h-9 items-center text-xs text-muted underline-offset-4 hover:text-ink hover:underline focus-visible:rounded-input sm:hidden">
          {commit.evidence_label || prettyUrl(commit.evidence_url)}
        </a>
      )}
    </article>
  )
}

export default CommitRow
