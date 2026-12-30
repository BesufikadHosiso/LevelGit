import { Link } from 'react-router-dom'
import { ArrowRight, GitCommitHorizontal, Plus } from 'lucide-react'
import CommitCard from '../commits/CommitCard'
import Button from '../ui/Button'
import Skeleton from '../ui/Skeleton'

const TodayCommits = ({
  commits = [],
  loading = false,
  timeZone = 'UTC',
  onLogCommit,
  logCommitButtonRef,
}) => {
  return (
    <section aria-labelledby="today-commits-heading" className="min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-baseline gap-2.5">
          <h2 id="today-commits-heading" className="text-lg font-semibold tracking-tight text-ink">
            Today
          </h2>
          {!loading && (
            <span className="font-mono text-xs text-muted">
              {commits.length} {commits.length === 1 ? 'commit' : 'commits'}
            </span>
          )}
        </div>
        <Link
          to="/commits"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-input px-2 text-sm font-medium text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          View all
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      {loading ? (
        <div className="mt-3 space-y-2.5">
          <Skeleton className="h-28 w-full rounded-card" />
          <Skeleton className="h-28 w-full rounded-card" />
        </div>
      ) : commits.length === 0 ? (
        <div className="mt-3 rounded-card border border-dashed border-border-strong bg-surface/60 px-5 py-8 text-center">
          <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-surface-2 text-muted">
            <GitCommitHorizontal className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <h3 className="mt-4 text-base font-semibold tracking-tight text-ink">
            Nothing committed yet today.
          </h3>
          <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-muted">
            What did you learn? Write it down while it&apos;s fresh.
          </p>
          <div className="mt-5 flex justify-center">
            <Button ref={logCommitButtonRef} variant="secondary" onClick={onLogCommit}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Log commit
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-3 space-y-2.5">
          {commits.map((commit) => (
            <CommitCard key={commit.id} commit={commit} timeZone={timeZone} compact />
          ))}
        </div>
      )}
    </section>
  )
}

export default TodayCommits
