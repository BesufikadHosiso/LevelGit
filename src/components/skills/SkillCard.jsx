import { useEffect, useRef, useState } from 'react'
import { GitCommitHorizontal, MoreHorizontal, Pencil, Plus, Trash2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import {
  formatCommitTimestamp,
  formatCount,
  formatDuration,
} from '../../lib/dates'
import { levelProgress } from '../../lib/levels'

const SkillCard = ({
  skill,
  level,
  recentCommit = null,
  timeZone = 'UTC',
  onRename,
  onDelete,
  onAddCommit,
  onOpenCommit,
}) => {
  const navigate = useNavigate()
  const progress = levelProgress(level?.xp ?? 0)
  const commitCount = Number(level?.commit_count) || 0
  const commitTime = formatDuration(level?.total_minutes) || '0 min'
  const baselineXp = Math.max(0, Number(skill.baseline_xp) || 0)
  const lastCommitted = level?.last_committed_at
    ? formatCommitTimestamp(level.last_committed_at, timeZone)
    : null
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

  const progressText = progress.isMaxLevel
    ? 'Maximum level reached'
    : `${progress.xpForNext} XP to level ${progress.level + 1}`

  return (
    <article className="grid min-w-0 gap-4 py-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-x-6 md:gap-y-4 xl:grid-cols-[minmax(0,1fr)_minmax(13rem,.9fr)_minmax(0,1.15fr)_2.5rem] xl:items-center xl:gap-6">
      <div className="flex min-w-0 items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="break-words text-base font-semibold tracking-tight text-ink sm:text-lg">
            {skill.name}
          </h3>
          <p className="mt-1 text-xs text-muted tabular-nums">
            {commitCount} {commitCount === 1 ? 'commit' : 'commits'} · {commitTime}
          </p>
          {lastCommitted && (
            <p className="mt-1 text-xs text-muted">
              Last active <time dateTime={level.last_committed_at}>{lastCommitted.dateLabel}</time>
            </p>
          )}
        </div>
        <div className="relative shrink-0" ref={menuRef}>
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
          {menuOpen && (
            <SkillActions
              skill={skill}
              onRename={onRename}
              onDelete={onDelete}
              onClose={() => setMenuOpen(false)}
            />
          )}
        </div>
      </div>

      <div className="min-w-0">
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-sm font-medium text-ink">Level {progress.level}</span>
          <span className="shrink-0 text-xs text-muted tabular-nums">
            {formatCount(progress.xp)} XP
            {baselineXp > 0 ? ` · ${formatCount(baselineXp)} from starting level` : ''}
          </span>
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
      </div>

      <div className="min-w-0 md:col-span-2 xl:col-span-1">
        <h4 className="text-xs font-medium text-muted">Recent work</h4>
        {recentCommit ? (
          <button
            type="button"
            onClick={() => onOpenCommit?.(recentCommit)}
            className="mt-2 flex min-h-11 w-full min-w-0 items-start gap-2 rounded-input text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            aria-label={`Open commit: ${recentCommit.title}`}
          >
            <GitCommitHorizontal
              className="mt-0.5 h-4 w-4 shrink-0 text-muted"
              aria-hidden="true"
            />
            <span className="min-w-0 flex-1">
              <span className="line-clamp-2 break-words text-sm font-medium leading-relaxed text-ink hover:underline hover:underline-offset-4">
                {recentCommit.title}
              </span>
              <span className="mt-1 block text-xs text-muted">
                <time dateTime={recentCommit.committed_at}>
                  {formatCommitTimestamp(recentCommit.committed_at, timeZone).label}
                </time>
              </span>
            </span>
          </button>
        ) : commitCount === 0 ? (
          <div className="mt-2">
            <p className="text-xs text-muted">No commits tagged yet.</p>
            <button
              type="button"
              onClick={() => onAddCommit?.(skill)}
              className="mt-2 inline-flex min-h-10 items-center gap-1.5 rounded-input text-sm font-medium text-accent hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add commit
            </button>
          </div>
        ) : (
          <p className="mt-2 text-xs text-muted">No recent commit available.</p>
        )}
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
