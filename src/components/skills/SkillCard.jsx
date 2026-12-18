import {
  CalendarDays,
  GitCommitHorizontal,
  Pencil,
  Timer,
  Trash2,
} from 'lucide-react'
import Badge from '../ui/Badge'
import Button from '../ui/Button'
import Card from '../ui/Card'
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
  const focusTime = formatDuration(level?.total_minutes) || '—'
  const lastCommitted = level?.last_committed_at
    ? formatCommitTimestamp(level.last_committed_at, timeZone)
    : null
  const progressText = progress.isMaxLevel
    ? 'Maximum level reached'
    : `${progress.xpForNext} XP to level ${progress.level + 1}`

  return (
    <Card
      as="article"
      padded={false}
      className="flex h-full flex-col gap-5 p-4 sm:p-5"
    >
      <header className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-xl leading-tight font-semibold tracking-tight text-ink break-words">
            {skill.name}
          </h2>
          <p className="mt-1 text-sm text-muted">
            Built from {commitCount} {commitCount === '1' ? 'commit' : 'commits'}
          </p>
        </div>
        <Badge color="indigo">Level {progress.level}</Badge>
      </header>

      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
          <span className="font-medium text-ink">Level {progress.level}</span>
          <span className="font-mono text-xs text-muted">{progress.xp} XP</span>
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

      <dl className="grid grid-cols-2 gap-3 rounded-input border border-border bg-surface-2/60 p-3 sm:grid-cols-3">
        <div className="min-w-0">
          <dt className="flex items-center gap-1.5 text-xs text-muted">
            <GitCommitHorizontal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Commits
          </dt>
          <dd className="mt-1 font-mono text-sm text-ink">{commitCount}</dd>
        </div>
        <div className="min-w-0">
          <dt className="flex items-center gap-1.5 text-xs text-muted">
            <Timer className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Focus time
          </dt>
          <dd className="mt-1 font-mono text-sm text-ink">{focusTime}</dd>
        </div>
        <div className="min-w-0 col-span-2 sm:col-span-1">
          <dt className="flex items-center gap-1.5 text-xs text-muted">
            <CalendarDays className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Last active
          </dt>
          <dd className="mt-1 font-mono text-sm break-words text-ink">
            {lastCommitted ? (
              <time dateTime={level.last_committed_at} title={lastCommitted.label}>
                {lastCommitted.dateLabel}
              </time>
            ) : (
              '—'
            )}
          </dd>
        </div>
      </dl>

      <div>
        <h3 className="text-sm font-medium text-ink">Recent commits</h3>
        {recentCommits.length > 0 ? (
          <ul className="mt-2 space-y-2">
            {recentCommits.map((commit) => {
              const timestamp = formatCommitTimestamp(commit.committed_at, timeZone)
              return (
                <li key={commit.id} className="flex min-w-0 items-start gap-2">
                  <GitCommitHorizontal
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted"
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">{commit.title}</p>
                    <p className="mt-0.5 text-xs text-muted">
                      <time dateTime={commit.committed_at}>{timestamp.label}</time>
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-xs text-muted">
                    {commit.short_hash || '······'}
                  </span>
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="mt-2 text-sm leading-relaxed text-muted">
            No commits tagged yet. Add this skill to a commit to start its level.
          </p>
        )}
      </div>

      <footer className="mt-auto flex flex-wrap items-center justify-end gap-2 border-t border-border pt-4">
        <Button variant="ghost" size="sm" onClick={() => onRename(skill)}>
          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          Rename skill
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="text-danger"
          onClick={() => onDelete(skill)}
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          Delete skill
        </Button>
      </footer>
    </Card>
  )
}

export default SkillCard
