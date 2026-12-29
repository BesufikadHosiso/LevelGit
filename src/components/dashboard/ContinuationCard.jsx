import { Link } from 'react-router-dom'
import { ArrowRight, ExternalLink, Route as RouteIcon, Sparkles } from 'lucide-react'
import Card from '../ui/Card'
import Pill from '../ui/Pill'
import { formatCommitTimestamp } from '../../lib/dates'

const linkClass =
  'inline-flex min-h-11 items-center gap-1.5 rounded-input text-sm font-medium text-indigo underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

const ContinuationCard = ({ result, timeZone = 'UTC' }) => {
  const isEmpty = !result || result.kind === 'empty'

  return (
    <Card as="section" className="p-4 sm:p-6" padded={false} aria-labelledby="continuation-title">
      <div className="flex items-center gap-2.5">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-input bg-indigo-soft text-indigo">
          {isEmpty ? (
            <Sparkles className="h-5 w-5" aria-hidden="true" />
          ) : (
            <RouteIcon className="h-5 w-5" aria-hidden="true" />
          )}
        </span>
        <div className="min-w-0">
          <h2 id="continuation-title" className="text-base font-semibold text-ink">
            Continue learning
          </h2>
          <p className="text-xs text-muted">
            {isEmpty
              ? 'Your current skill and next step'
              : result.kind === 'path'
                ? result.skill
                  ? 'Current skill · active path'
                  : 'Active path'
                : 'Current skill'}
          </p>
        </div>
      </div>

      {isEmpty ? (
        <div className="mt-4">
          <p className="text-sm font-medium text-ink">No skill in progress yet.</p>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            Log a commit tagged with a skill or start a learning path to see your next step here.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-4">
            <Link to="/paths" className={linkClass}>
              Browse paths
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link to="/commits" className={linkClass}>
              View commits
            </Link>
          </div>
        </div>
      ) : result.kind === 'path' ? (
        <div className="mt-4">
          {result.skill && (
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted">Skill</p>
              <p className="mt-0.5 font-display text-xl font-semibold tracking-tight text-ink">
                {result.skill.name}
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                {result.skill.level != null && (
                  <span className="font-mono text-xs text-muted">Level {result.skill.level}</span>
                )}
                {result.relatedSkills.length > 1 && (
                  <div className="flex flex-wrap gap-1.5" aria-label="Skills on this path">
                    {result.relatedSkills
                      .filter((entry) => entry.id !== result.skill.id)
                      .map((entry) => (
                        <Pill key={entry.id}>{entry.name}</Pill>
                      ))}
                  </div>
                )}
              </div>
            </div>
          )}

          <div className={`${result.skill ? 'mt-4 border-t border-border pt-4' : ''}`}>
            <p className="text-xs font-medium uppercase tracking-wide text-muted">Path</p>
            <p className="mt-1 text-base font-semibold leading-snug text-ink">{result.path.title}</p>
            {result.official && (
              <p className="mt-0.5 text-xs text-muted">Official path · {result.official.sourceName}</p>
            )}
            {result.stepCount > 0 && (
              <p className="mt-1 font-mono text-xs text-muted">
                {result.doneCount} of {result.stepCount} steps done
              </p>
            )}

            {result.nextStep ? (
              <div className="mt-3">
                <p className="text-xs font-medium uppercase tracking-wide text-muted">Next step</p>
                <p className="mt-1 text-sm font-medium leading-snug text-ink">
                  {result.nextStep.title}
                </p>
                {result.nextStep.resource_url && (
                  <a
                    href={result.nextStep.resource_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex max-w-full items-start gap-1 break-words text-sm font-medium text-indigo underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <span className="min-w-0 break-all">
                      {result.nextStep.resource_label || 'Open official resource'}
                    </span>
                    <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                )}
              </div>
            ) : (
              <p className="mt-3 text-sm leading-relaxed text-muted">
                All steps done — ready to complete this path.
              </p>
            )}

            <Link to={`/paths/${result.path.id}`} className={`${linkClass} mt-2`}>
              Open path
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">Skill</p>
          <p className="mt-0.5 font-display text-xl font-semibold tracking-tight text-ink">
            {result.skill.name}
          </p>
          <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
            {result.skill.level != null && (
              <span className="font-mono">Level {result.skill.level}</span>
            )}
            {result.skill.lastCommittedAt && (
              <span>
                Last practiced {formatCommitTimestamp(result.skill.lastCommittedAt, timeZone).label}
              </span>
            )}
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            {result.activePathCount > 0
              ? 'No path is linked to this skill yet. Pick a path to keep going.'
              : 'Start a path or log a commit with this skill to map your next step.'}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-4">
            <Link to="/paths" className={linkClass}>
              Browse paths
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link to="/skills" className={linkClass}>
              View skills
            </Link>
          </div>
        </div>
      )}
    </Card>
  )
}

export default ContinuationCard
