import { Link } from 'react-router-dom'
import { ArrowRight, ExternalLink, Route as RouteIcon, Sparkles } from 'lucide-react'
import Card from '../ui/Card'
import Pill from '../ui/Pill'
import { formatCommitTimestamp } from '../../lib/dates'

const linkClass =
  'inline-flex min-h-11 items-center gap-1.5 rounded-input text-sm font-medium text-indigo underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

function ProgressBar({ doneCount, stepCount, label }) {
  if (!Number.isFinite(stepCount) || stepCount <= 0) return null
  const safeDone = Math.min(Math.max(0, doneCount), stepCount)
  const percent = Math.round((safeDone / stepCount) * 100)
  return (
    <div className="mt-3">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-xs text-muted">
          <span className="font-mono tabular-nums text-ink">{safeDone}</span> of{' '}
          <span className="font-mono tabular-nums text-ink">{stepCount}</span> steps completed
        </p>
        <p className="font-mono text-[11px] tabular-nums text-muted">{percent}%</p>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={stepCount}
        aria-valuenow={safeDone}
        aria-valuetext={`${safeDone} of ${stepCount} steps completed`}
        className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-2"
      >
        <div
          className="h-full rounded-full bg-moss motion-safe:transition-[width] motion-safe:duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}

const ContinuationCard = ({ result, timeZone = 'UTC' }) => {
  const isEmpty = !result || result.kind === 'empty'
  const isPath = result?.kind === 'path'
  const relatedSkills = (result?.relatedSkills ?? []).filter((entry) => entry?.id && entry?.name)
  const currentSkillId = result?.skill?.id ?? null
  const otherRelatedSkills = relatedSkills.filter((entry) => entry.id !== currentSkillId)
  const singleSkillPath =
    isPath && Boolean(result.skill) && otherRelatedSkills.length === 0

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
              : isPath
                ? singleSkillPath
                  ? 'Single-skill learning path'
                  : result.skill
                    ? 'Active path'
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
      ) : isPath ? (
        <div className="mt-4">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted">
              {singleSkillPath ? 'Learning path' : 'Learning path'}
            </p>
            <p className="mt-1 font-display text-xl font-semibold leading-snug tracking-tight text-ink sm:text-[1.35rem]">
              {result.path.title}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
              {singleSkillPath && result.skill?.level != null && (
                <span className="font-mono tabular-nums">Skill level {result.skill.level}</span>
              )}
              {result.official && (
                <>
                  {singleSkillPath && result.skill?.level != null && (
                    <span aria-hidden="true" className="text-faint">·</span>
                  )}
                  <span>Official path · {result.official.sourceName}</span>
                </>
              )}
            </div>
          </div>

          <ProgressBar
            doneCount={result.doneCount}
            stepCount={result.stepCount}
            label={`${result.path.title} progress`}
          />

          {!singleSkillPath && result.skill && (
            <div className="mt-4">
              <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted">
                Current skill
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <p className="text-sm font-semibold text-ink">{result.skill.name}</p>
                {result.skill.level != null && (
                  <span className="font-mono text-xs tabular-nums text-muted">
                    Level {result.skill.level}
                  </span>
                )}
              </div>
              {otherRelatedSkills.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5" aria-label="Other skills on this path">
                  {otherRelatedSkills.map((entry) => (
                    <Pill key={entry.id}>{entry.name}</Pill>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="mt-4">
            <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted">
              {result.nextStep ? 'Next step' : 'Status'}
            </p>
            {result.nextStep ? (
              <>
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
              </>
            ) : result.stepCount > 0 ? (
              <p className="mt-1 text-sm leading-relaxed text-muted">
                All steps done — ready to complete this path.
              </p>
            ) : (
              <p className="mt-1 text-sm leading-relaxed text-muted">
                No steps added yet. Open the path to plan the next milestone.
              </p>
            )}
          </div>

          <Link to={`/paths/${result.path.id}`} className={`${linkClass} mt-3`}>
            Continue path
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="mt-4">
          <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted">Skill</p>
          <p className="mt-1 font-display text-xl font-semibold tracking-tight text-ink">
            {result.skill.name}
          </p>
          <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
            {result.skill.level != null && (
              <span className="font-mono tabular-nums">Level {result.skill.level}</span>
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
