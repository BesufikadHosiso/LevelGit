import { forwardRef } from 'react'
import { GitCommitHorizontal } from 'lucide-react'
import { addDaysToKey, formatDateKey } from '../../lib/dates'
import { levelProgress } from '../../lib/levels'

const HEAT_CLASSES = ['bg-heat-0', 'bg-heat-1', 'bg-heat-2', 'bg-heat-3', 'bg-heat-4']

function heatLevel(count) {
  if (!count) return 0
  if (count <= 2) return 1
  if (count <= 4) return 2
  if (count <= 7) return 3
  return 4
}

const WrappedPoster = forwardRef(function WrappedPoster(
  { username, displayName, summary },
  ref,
) {
  const days = summary.period === 'week' ? 7 : 30
  const heatDays = Array.from({ length: days }, (_, index) =>
    addDaysToKey(summary.endKey, -(days - 1 - index)),
  )
  const maxXp = Math.max(1, ...summary.topSkills.map((skill) => skill.xp))

  return (
    <article
      ref={ref}
      className="aspect-[4/5] w-full overflow-hidden rounded-card border border-border bg-surface text-ink shadow-card"
      aria-label={`LevelGit ${summary.periodLabel.toLowerCase()} recap for @${username}`}
    >
      <div className="flex h-full flex-col justify-between p-5 sm:p-7">
        <header>
          <div className="flex items-center justify-between gap-3 font-mono text-xs text-muted">
            <span className="font-display text-lg font-semibold tracking-tight text-ink sm:text-xl">
              LevelGit
            </span>
            <span>/u/{username}</span>
          </div>
          <h1 className="mt-6 font-display text-3xl leading-tight font-semibold tracking-tight text-balance sm:mt-8 sm:text-4xl">
            Your {summary.periodLabel.toLowerCase()} in commits
          </h1>
          <p className="mt-2 text-sm text-muted sm:text-base">
            {displayName || `@${username}`} ·{' '}
            {formatDateKey(summary.startKey, { includeYear: false })} –{' '}
            {formatDateKey(summary.endKey)}
          </p>
        </header>

        <section aria-label="Recap totals" className="mt-6">
          <div className="border-y border-border py-5 sm:py-6">
            <p className="font-mono text-4xl leading-none font-medium text-ink sm:text-5xl">
              {summary.xpLabel}
            </p>
            <p className="mt-2 text-sm font-medium text-muted">XP earned from real work</p>
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4">
            <div>
              <dt className="text-xs text-muted">Commits</dt>
              <dd className="mt-1 font-mono text-xl text-ink">{summary.commitCount}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">{summary.timeLabel || 'Focus time'}</dt>
              <dd className="mt-1 font-mono text-xl text-ink">{summary.focusLabel}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Active days</dt>
              <dd className="mt-1 font-mono text-xl text-ink">{summary.activeDays}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Current streak</dt>
              <dd className="mt-1 font-mono text-xl text-ink">
                {summary.momentum.currentRunDays} d
              </dd>
            </div>
          </dl>
        </section>

        <section aria-label="Top skills" className="mt-6">
          <h2 className="text-sm font-semibold text-ink">Top skills</h2>
          <ol className="mt-3 space-y-2.5">
            {summary.topSkills.length === 0 ? (
              <li className="text-sm text-muted">Tag a commit to start a skill.</li>
            ) : (
              summary.topSkills.map((skill) => {
                const progress = levelProgress(skill.xp)
                return (
                  <li key={skill.skill_id || skill.id} className="min-w-0">
                    <div className="flex items-baseline justify-between gap-2 text-xs">
                      <span className="font-medium text-ink break-words">{skill.name}</span>
                      <span className="font-mono text-muted">L{progress.level} · {skill.xp} XP</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-2">
                      <div
                        className="h-full rounded-full bg-indigo"
                        style={{ width: `${Math.round((skill.xp / maxXp) * 100)}%` }}
                        aria-hidden="true"
                      />
                    </div>
                  </li>
                )
              })
            )}
          </ol>
        </section>

        <footer className="mt-6 border-t border-border pt-4">
          <div className="flex items-end justify-between gap-3">
            <div>
              <div className="flex items-center gap-1.5 text-xs text-muted">
                <GitCommitHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                {days}-day activity
              </div>
              <div
                className="mt-2 grid w-full gap-1"
                style={{ gridTemplateColumns: `repeat(${days}, minmax(0, 1fr))` }}
                aria-hidden="true"
              >
                {heatDays.map((dateKey) => (
                  <span
                    key={dateKey}
                    className={`h-2.5 rounded-[2px] ${HEAT_CLASSES[heatLevel(summary.byDate[dateKey]?.heat ?? 0)]}`}
                  />
                ))}
              </div>
            </div>
            <p className="max-w-28 text-right font-mono text-xs text-muted break-words">
              levelgit.app/u/{username}
            </p>
          </div>
        </footer>
      </div>
    </article>
  )
})

export default WrappedPoster
