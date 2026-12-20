import { GitCommitHorizontal, Link2 } from 'lucide-react'
import Pill from '../ui/Pill'
import { formatCommitTimestamp, formatDuration } from '../../lib/dates'

function evidenceLabel(commit) {
  if (commit.evidence_label) return commit.evidence_label
  try {
    return new URL(commit.evidence_url).hostname
  } catch {
    return 'Evidence'
  }
}

const PublicCommitList = ({ commits = [], timeZone = 'UTC' }) => {
  if (commits.length === 0) {
    return (
      <p className="mt-4 text-sm leading-relaxed text-muted">
        No commits yet. The work will appear here as soon as it is published.
      </p>
    )
  }

  return (
    <ol className="mt-4 divide-y divide-border border-y border-border">
      {commits.map((commit) => {
        const { label } = formatCommitTimestamp(commit.committed_at, timeZone)
        const duration = formatDuration(commit.duration_minutes)
        return (
          <li key={commit.id} className="py-4 first:pt-0 last:pb-0">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs text-muted">
              <span className="inline-flex items-center gap-1.5 text-ink">
                <GitCommitHorizontal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {commit.short_hash}
              </span>
              <span aria-hidden="true">·</span>
              <time dateTime={commit.committed_at}>{label}</time>
              {duration && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{duration}</span>
                </>
              )}
            </div>
            <p className="mt-1.5 text-sm leading-snug font-medium text-ink text-wrap-pretty">
              {commit.title}
            </p>
            {commit.insight && (
              <p className="mt-1.5 text-sm leading-relaxed text-muted text-wrap-pretty">
                {commit.insight}
              </p>
            )}
            <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1.5">
              {(commit.skills || []).map((skill) => (
                <Pill key={skill.id || skill.name}>{skill.name}</Pill>
              ))}
              {commit.evidence_url && (
                <a
                  href={commit.evidence_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-w-0 items-center gap-1 font-mono text-xs text-indigo transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <Link2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="break-all">{evidenceLabel(commit)}</span>
                </a>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

export default PublicCommitList
