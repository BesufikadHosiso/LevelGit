import { Link } from 'react-router-dom'
import { ArrowRight, ExternalLink, GitCommitHorizontal, Route as RouteIcon } from 'lucide-react'
import Card from '../ui/Card'
import Pill from '../ui/Pill'
import Button from '../ui/Button'
import { getOfficialPathForRow } from '../../data/officialPaths'
import { formatCommitTimestamp } from '../../lib/dates'

const ResumeCard = ({ lastCommit, activePath, timeZone = 'UTC', onLogCommit }) => {
  const nextStep = activePath?.path_steps?.find((step) => !step.done)
  const official = getOfficialPathForRow(activePath)
  const timestamp = lastCommit
    ? formatCommitTimestamp(lastCommit.committed_at, timeZone)
    : null

  return (
    <Card className="p-4 sm:p-6" padded={false}>
      <h2 className="text-base font-semibold text-ink">Pick up where you left off</h2>

      {lastCommit ? (
        <div className="mt-4">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-muted">
            <span className="inline-flex items-center gap-1.5 text-ink">
              <GitCommitHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              {lastCommit.short_hash}
            </span>
            <span aria-hidden="true">·</span>
            <span>{timestamp.label}</span>
          </div>
          <p className="mt-2 line-clamp-2 text-base leading-snug font-semibold tracking-tight text-ink">
            {lastCommit.title}
          </p>
          {lastCommit.skills?.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {lastCommit.skills.slice(0, 4).map((skill) => (
                <Pill key={skill.id}>{skill.name}</Pill>
              ))}
            </div>
          )}
          <div className="mt-4 grid gap-2">
            <Button variant="primary" fullWidth onClick={onLogCommit} className="justify-between">
              Log next commit
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Link
              to="/commits"
              className="inline-flex min-h-11 items-center justify-center rounded-input px-3 text-sm font-medium text-muted transition-colors hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Open timeline
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-4">
          <p className="text-sm leading-relaxed text-muted">
            Your journal is a clean slate. Log what you learn today and future you will know
            exactly where to restart.
          </p>
          <Button variant="secondary" fullWidth className="mt-4" onClick={onLogCommit}>
            Log your first commit
          </Button>
        </div>
      )}

      {activePath && (
        <div className="mt-5 border-t border-border pt-4">
          <div className="flex items-center gap-2 text-sm font-medium text-ink">
            <RouteIcon className="h-4 w-4 text-muted" aria-hidden="true" />
            <span className="min-w-0 truncate">{activePath.title}</span>
          </div>
          {official && (
            <p className="mt-1 text-xs text-muted">Official path · {official.sourceName}</p>
          )}
          {nextStep ? (
            <>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Next step: <span className="font-medium text-ink">{nextStep.title}</span>
              </p>
              {nextStep.resource_url && (
                <a
                  href={nextStep.resource_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex max-w-full items-start gap-1 break-words text-sm font-medium text-indigo underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <span className="min-w-0 break-all">
                    {nextStep.resource_label || 'Open official resource'}
                  </span>
                  <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              )}
            </>
          ) : (
            <p className="mt-2 text-sm text-muted">All steps done — ready to complete this path.</p>
          )}
          <Link
            to="/paths"
            className="mt-2 inline-flex min-h-11 items-center gap-1.5 rounded-input text-sm font-medium text-indigo underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Open path
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      )}
    </Card>
  )
}

export default ResumeCard
