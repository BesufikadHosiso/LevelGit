import { forwardRef } from 'react'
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
      className="aspect-[4/5] w-full max-w-[480px] mx-auto overflow-hidden rounded-[24px] border border-border bg-surface text-ink shadow-2xl"
      aria-label={`LevelGit ${summary.periodLabel.toLowerCase()} recap for @${username}`}
    >
      <div className="flex h-full flex-col justify-between p-6 sm:p-8">
        <header>
          <div className="flex items-center justify-between gap-3 text-[11px] uppercase tracking-widest text-muted">
            <span className="font-display font-semibold text-ink">
              LevelGit
            </span>
            <span className="font-mono">REC/{username.toUpperCase()}</span>
          </div>
          <h1 className="mt-8 font-display text-[2.5rem] leading-[0.95] font-bold tracking-tight text-ink">
            Your {summary.periodLabel.toLowerCase()}<br/>in commits
          </h1>
          <p className="mt-3 font-mono text-[13px] text-muted">
            {displayName || `@${username}`} • {formatDateKey(summary.startKey, { includeYear: false })} – {formatDateKey(summary.endKey, { includeYear: false })}
          </p>
        </header>

        <section aria-label="Recap totals" className="mt-8">
          <div className="rounded-2xl bg-surface-2/60 p-6 border border-border/50">
            <p className="font-mono text-5xl font-bold tracking-tight text-ink">
              {summary.xpLabel.replace(' XP', '')}
            </p>
            <p className="mt-1 text-sm font-medium text-muted uppercase tracking-wide">Skill XP earned</p>
          </div>

          <dl className="mt-4 grid grid-cols-2 gap-3">
            {[
              { label: 'Commits', value: summary.commitCount },
              { label: summary.timeLabel || 'Focus time', value: summary.focusLabel },
              { label: 'Active days', value: summary.activeDays },
              { label: 'Streak', value: `${summary.momentum.currentRunDays}d` },
            ].map((stat, i) => (
              <div key={i} className="rounded-2xl bg-surface-2/40 p-4 border border-border/30">
                <dt className="text-[11px] uppercase tracking-wider text-muted font-semibold">{stat.label}</dt>
                <dd className="mt-1 font-mono text-xl font-semibold text-ink">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-label="Top skills" className="mt-8">
          <h2 className="text-[11px] uppercase tracking-widest font-semibold text-muted mb-4">Top proficiency</h2>
          <ol className="space-y-3">
            {summary.topSkills.length === 0 ? (
              <li className="text-sm text-muted italic">No skill tags detected.</li>
            ) : (
              summary.topSkills.slice(0, 3).map((skill) => {
                const progress = levelProgress(skill.xp)
                return (
                  <li key={skill.skill_id || skill.id} className="group">
                    <div className="flex items-center justify-between gap-4 mb-1.5">
                      <span className="font-semibold text-ink text-sm">{skill.name}</span>
                      <span className="font-mono text-xs text-muted">Lvl {progress.level}</span>
                    </div>
                    <div className="h-2 w-full bg-surface-2 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-indigo rounded-full transition-all duration-700"
                        style={{ width: `${Math.min(100, Math.round((skill.xp / maxXp) * 100))}%` }}
                      />
                    </div>
                  </li>
                )
              })
            )}
          </ol>
        </section>

        <footer className="mt-8 pt-6 border-t border-border">
          <div className="flex items-center justify-between gap-4">
            <div className="flex-1">
              <div className="grid grid-flow-col gap-0.5" style={{ gridTemplateRows: 'repeat(7, 1fr)' }}>
                {heatDays.map((dateKey) => (
                  <div
                    key={dateKey}
                    className={`h-1.5 w-1.5 rounded-[1px] ${HEAT_CLASSES[heatLevel(summary.byDate[dateKey]?.heat ?? 0)]}`}
                  />
                ))}
              </div>
            </div>
            <p className="font-mono text-[10px] text-muted uppercase tracking-widest text-right">
              levelgit.app<br/>/{username}
            </p>
          </div>
        </footer>
      </div>
    </article>
  )
})

export default WrappedPoster
