import { Check, Edit2, GitCommitHorizontal, Link2, Timer, Trash2 } from 'lucide-react'
import Badge from '../ui/Badge'
import Pill from '../ui/Pill'
import { cn } from '../../lib/utils'
import { formatCommitTimestamp, formatDuration } from '../../lib/dates'

function prettyUrl(value) {
  return String(value || '').replace(/^https?:\/\//, '').replace(/\/$/, '')
}

const CommitCard = ({ commit, timeZone = 'UTC', onEdit, onDelete, compact = false }) => {
  const timestamp = formatCommitTimestamp(commit.committed_at, timeZone)
  const duration = formatDuration(commit.duration_minutes)
  const skills = commit.skills ?? []
  const showActions = !compact && !commit._optimistic && (onEdit || onDelete)

  return (
    <article
      className={cn(
        'rounded-card border border-border bg-surface',
        compact ? 'p-4' : 'p-4 sm:p-5',
        commit._optimistic && 'opacity-80',
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-2 sm:gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-muted">
          <span className="inline-flex items-center gap-1.5 text-ink">
            <GitCommitHorizontal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {commit.short_hash || '······'}
          </span>
          <span aria-hidden="true">·</span>
          <time dateTime={commit.committed_at}>{timestamp.label}</time>
          {duration && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Timer className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {duration}
              </span>
            </>
          )}
          {commit.energy && (
            <>
              <span aria-hidden="true">·</span>
              <span className="capitalize">{commit.energy} energy</span>
            </>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <Badge color={commit._optimistic ? 'neutral' : 'moss'}>
            {commit._optimistic ? (
              'Saving…'
            ) : (
              <>
                <Check className="h-3 w-3" aria-hidden="true" />
                Committed
              </>
            )}
          </Badge>
          {showActions && (
            <div className="ml-1 flex items-center gap-0.5">
              {onEdit && (
                <button
                  type="button"
                  onClick={onEdit}
                  aria-label={`Edit commit ${commit.short_hash || commit.title}`}
                  title="Edit commit"
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-input text-muted transition-colors hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <Edit2 className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
              {onDelete && (
                <button
                  type="button"
                  onClick={onDelete}
                  aria-label={`Delete commit ${commit.short_hash || commit.title}`}
                  title="Delete commit"
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-input text-muted transition-colors hover:bg-surface-2 hover:text-danger focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <h3
        className={cn(
          'mt-2 leading-snug font-semibold tracking-tight text-ink',
          compact ? 'text-base' : 'text-lg',
        )}
      >
        {commit.title}
      </h3>

      {commit.insight && (
        <p
          className={cn(
            'mt-1.5 text-sm leading-relaxed text-muted',
            compact && 'line-clamp-2',
          )}
        >
          {commit.insight}
        </p>
      )}

      {!compact && commit.built && (
        <div className="mt-3">
          <p className="text-xs font-medium text-muted">What I built</p>
          <p className="mt-1 text-sm leading-relaxed text-ink">{commit.built}</p>
        </div>
      )}

      {(skills.length > 0 || commit.evidence_url) && (
        <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-2">
          {skills.map((skill) => (
            <Pill key={skill.id}>{skill.name}</Pill>
          ))}
          {commit.evidence_url && (
            <a
              href={commit.evidence_url}
              target="_blank"
              rel="noopener noreferrer"
              title={commit.evidence_url}
              className="inline-flex min-h-8 min-w-0 items-center gap-1.5 rounded-input px-1 font-mono text-xs text-indigo underline-offset-4 transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Link2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="break-all">
                {commit.evidence_label || prettyUrl(commit.evidence_url)}
              </span>
            </a>
          )}
        </div>
      )}
    </article>
  )
}

export default CommitCard
