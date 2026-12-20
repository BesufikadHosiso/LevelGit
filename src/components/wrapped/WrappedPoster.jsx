import { forwardRef } from 'react'
import { addDaysToKey, formatDateKey } from '../../lib/dates'

const HEAT_CLASSES = ['bg-heat-0', 'bg-heat-1', 'bg-heat-2', 'bg-heat-3', 'bg-heat-4']

function heatLevel(count) {
  if (!count) return 0
  if (count <= 2) return 1
  if (count <= 4) return 2
  if (count <= 7) return 3
  return 4
}

const WrappedPoster = forwardRef(function WrappedPoster(
  { username, summary },
  ref,
) {
  const days = summary.period === 'week' ? 7 : 30
  const heatDays = Array.from({ length: days }, (_, index) =>
    addDaysToKey(summary.endKey, -(days - 1 - index)),
  )

  return (
    <article
      ref={ref}
      className="aspect-[4/5] w-full max-w-[480px] h-full max-h-[85vh] mx-auto overflow-hidden rounded-[24px] border border-border bg-surface text-ink shadow-2xl relative flex flex-col"
      aria-label={`LevelGit ${summary.periodLabel.toLowerCase()} recap for @${username}`}
    >
      {/* Editorial design: subtle line-based separators and precise grid alignment */}
      <div className="flex h-full flex-col p-8">
        <header className="flex justify-between items-start mb-12">
          <div>
            <div className="font-display font-semibold text-ink text-sm">LevelGit</div>
            <div className="font-mono text-[10px] text-muted tracking-widest mt-0.5">U/{username.toUpperCase()}</div>
          </div>
          <div className="text-right">
            <div className="font-mono text-[10px] text-muted uppercase tracking-widest">Recap</div>
            <div className="font-mono text-sm font-medium text-ink mt-0.5">
              {formatDateKey(summary.startKey, { includeYear: false })} – {formatDateKey(summary.endKey, { includeYear: false })}
            </div>
          </div>
        </header>

        <section className="flex-1">
          <h1 className="font-display text-[2.5rem] leading-[0.9] font-bold tracking-tight text-ink mb-10">
            Your {summary.periodLabel.toLowerCase()}<br/>
            <span className="text-muted/60">in commits</span>
          </h1>

          <div className="space-y-8">
            <div className="relative">
              <div className="text-[11px] font-semibold uppercase tracking-widest text-muted mb-2">Total XP</div>
              <div className="font-mono text-6xl font-bold tracking-tighter text-ink">{summary.xpLabel.replace(' XP', '')}</div>
              <div className="absolute top-0 right-0 h-full w-px bg-border/50" />
            </div>

            <div className="grid grid-cols-2 gap-x-8 gap-y-6">
              {[
                { label: 'Commits', value: summary.commitCount },
                { label: summary.timeLabel || 'Focus', value: summary.focusLabel },
                { label: 'Active days', value: summary.activeDays },
                { label: 'Streak', value: `${summary.momentum.currentRunDays}d` },
              ].map((stat, i) => (
                <div key={i} className="border-t border-border/50 pt-3">
                  <div className="text-[10px] uppercase tracking-wider text-muted font-bold mb-0.5">{stat.label}</div>
                  <div className="font-mono text-lg font-semibold text-ink">{stat.value}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <footer className="mt-10 border-t border-border/50 pt-6">
          <div className="flex items-end justify-between">
            <div className="grid grid-flow-col gap-0.5" style={{ gridTemplateRows: 'repeat(7, 1fr)' }}>
              {heatDays.map((dateKey) => (
                <div
                  key={dateKey}
                  className={`h-1.5 w-1.5 rounded-[1px] ${HEAT_CLASSES[heatLevel(summary.byDate[dateKey]?.heat ?? 0)]}`}
                />
              ))}
            </div>
            <div className="font-mono text-[10px] text-muted uppercase tracking-widest text-right">
              levelgit.app<br/>U/{username}
            </div>
          </div>
        </footer>
      </div>
    </article>
  )
})

export default WrappedPoster
