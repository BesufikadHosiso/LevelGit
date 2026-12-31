import {
  CalendarDays,
  GitCommitHorizontal,
  MoreHorizontal,
  Pencil,
  Trash2,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import Badge from '../ui/Badge'
import {
  formatCommitTimestamp,
  formatCount,
  formatDuration,
} from '../../lib/dates'
import { levelProgress } from '../../lib/levels'

const SkillCard = ({
  skill,
  level,
  recentCommits = [],
  timeZone = 'UTC',
  onRename,
  onDelete,
}) => {
  const progress = levelProgress(level?.xp ?? 0)
  const commitCount = formatCount(level?.commit_count ?? 0)
  const commitTime = formatDuration(level?.total_minutes) || '—'
  const lastCommitted = level?.last_committed_at
    ? formatCommitTimestamp(level.last_committed_at, timeZone)
    : null
  const progressText = progress.isMaxLevel
    ? 'Maximum level reached'
    : `${progress.xpForNext} XP to level ${progress.level + 1}`
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    if (!menuOpen) return undefined
    const onPointerDown = (event) => {
      if (!menuRef.current?.contains(event.target)) setMenuOpen(false)
    }
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen])

  return (
    <article className="grid min-w-0 gap-4 py-5 sm:gap-x-6 sm:gap-y-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,1.1fr)_minmax(11rem,.85fr)_minmax(0,1.15fr)_2.75rem] xl:items-start xl:gap-5">
      <div className="flex min-w-0 items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
            <h3 className="break-words text-base font-semibold tracking-tight text-ink sm:text-lg">
              {skill.name}
            </h3>
            <Badge color="indigo">Level {progress.level}</Badge>
          </div>
          <p className="mt-1 text-xs text-muted">
            Built from {commitCount} {commitCount === '1' ? 'commit' : 'commits'}
          </p>
          <dl className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
            <div className="flex items-center gap-1.5">
              <dt className="text-xs text-muted">Commits</dt>
              <dd className="text-xs font-medium text-ink tabular-nums">{commitCount}</dd>
            </div>
            <div className="flex items-center gap-1.5">
              <dt className="text-xs text-muted">Time</dt>
              <dd className="text-xs font-medium text-ink tabular-nums">{commitTime}</dd>
            </div>
          </dl>
        </div>
        <div className="relative shrink-0 xl:hidden" ref={menuRef}>
          <button
            type="button"
            data-compact
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={`Actions for ${skill.name}`}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            title="More actions"
            className="inline-flex h-10 w-10 items-center justify-center rounded-input text-muted transition-colors hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
          </button>
          {menuOpen && <SkillActions skill={skill} onRename={onRename} onDelete={onDelete} onClose={() => setMenuOpen(false)} />}
        </div>
      </div>

      <div className="min-w-0">
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-sm font-medium text-ink">Level {progress.level}</span>
          <span className="shrink-0 text-xs text-muted tabular-nums">{formatCount(progress.xp)} XP</span>
        </div>
        <progress
          className="progress-track progress-track--indigo mt-2 w-full"
          max={100}
          value={Math.round(progress.progress * 100)}
          aria-label={`${skill.name} level progress`}
          aria-valuetext={
            progress.isMaxLevel
              ? `Level ${progress.level}, maximum level`
              : `Level ${progress.level}, ${progress.xpForNext} XP to level ${progress.level + 1}`
          }
        />
        <p className="mt-2 text-xs text-muted">{progressText}</p>
        {(Number(level?.commit_count) || 0) === 0 && progress.xp > 0 && (
          <p className="mt-2 max-w-sm text-xs leading-relaxed text-muted">
            Includes starting-level XP. Tag a commit to build on it.
          </p>
        )}
        <p className="mt-2 flex items-center gap-1.5 text-xs text-muted">
          <CalendarDays className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Last active</span>
          {lastCommitted ? (
            <time dateTime={level.last_committed_at} className="font-medium text-ink">
              {lastCommitted.dateLabel}
            </time>
          ) : (
            <span className="font-medium text-ink">—</span>
          )}
        </p>
      </div>

      <div className="min-w-0 md:col-span-2 xl:col-span-1">
        <div className="flex items-center justify-between gap-3">
          <h4 className="text-xs font-medium text-muted">Recent commits</h4>
          {recentCommits.length > 0 && (
            <span className="text-[11px] text-faint">{recentCommits.length} recent</span>
          )}
        </div>
        {recentCommits.length > 0 ? (
          <ul className="mt-2 space-y-2.5">
            {recentCommits.map((commit) => {
              const timestamp = formatCommitTimestamp(commit.committed_at, timeZone)
              return (
                <li key={commit.id} className="flex min-w-0 items-start gap-2">
                  <GitCommitHorizontal
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted"
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 break-words text-xs font-medium leading-relaxed text-ink sm:text-sm">
                      {commit.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted">
                      <time dateTime={commit.committed_at}>{timestamp.label}</time>
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] text-muted">
                    {commit.short_hash || '······'}
                  </span>
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="mt-2 max-w-sm text-xs leading-relaxed text-muted">
            No commits tagged yet. Add this skill to a commit to start its level.
          </p>
        )}
      </div>

      <div className="relative hidden justify-end xl:flex" ref={menuRef}>
        <button
          type="button"
          data-compact
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={`Actions for ${skill.name}`}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          title="More actions"
          className="inline-flex h-10 w-10 items-center justify-center rounded-input text-muted transition-colors hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
        </button>
        {menuOpen && <SkillActions skill={skill} onRename={onRename} onDelete={onDelete} onClose={() => setMenuOpen(false)} />}
      </div>
    </article>
  )
}

const SkillActions = ({ skill, onRename, onDelete, onClose }) => (
  <div
    role="menu"
    aria-label={`Actions for ${skill.name}`}
    className="absolute right-0 top-full z-20 mt-1 min-w-40 rounded-input border border-border bg-surface p-1 shadow-popover"
  >
    <button
      type="button"
      role="menuitem"
      onClick={() => { onClose(); onRename(skill) }}
      className="flex min-h-10 w-full items-center gap-2 rounded-[6px] px-3 text-sm text-ink hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <Pencil className="h-4 w-4 text-muted" aria-hidden="true" />
      Rename
    </button>
    <button
      type="button"
      role="menuitem"
      onClick={() => { onClose(); onDelete(skill) }}
      className="flex min-h-10 w-full items-center gap-2 rounded-[6px] px-3 text-sm text-danger hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <Trash2 className="h-4 w-4" aria-hidden="true" />
      Delete
    </button>
  </div>
)

export default SkillCard
