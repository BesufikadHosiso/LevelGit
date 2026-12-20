import { forwardRef } from 'react'
import { addDaysToKey } from '../../lib/dates'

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
    <div className="w-full" style={{ aspectRatio: '9/16' }}>
      <article
        ref={ref}
        className="relative w-[1080px] h-[1920px] bg-[#0B0D12] text-white overflow-hidden shadow-2xl select-none"
        style={{ transformOrigin: 'top left' }}
        aria-label={`LevelGit ${summary.periodLabel.toLowerCase()} recap for @${username}`}
      >
        {/* Mesh Gradient Background */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-indigo-500/20 via-transparent to-transparent" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,_var(--tw-gradient-stops))] from-accent/20 via-transparent to-transparent" />

        {/* Content Container with Safe Zones */}
        <div className="relative h-full flex flex-col justify-between p-[120px_80px]">
          
          {/* Header */}
          <header className="flex justify-between items-start">
            <div>
              <div className="font-sans font-bold text-2xl tracking-tighter">LevelGit</div>
              <div className="font-mono text-xl text-white/50 tracking-widest mt-2">U/{username.toUpperCase()}</div>
            </div>
            <div className="text-right">
              <div className="font-mono text-xl text-white/50 tracking-widest uppercase">Recap</div>
              <div className="font-mono text-2xl font-medium mt-1">
                {summary.periodLabel.toUpperCase()}
              </div>
            </div>
          </header>

          {/* Hero Achievement */}
          <section className="flex flex-col justify-center flex-1">
            <h1 className="font-sans text-[120px] leading-[0.9] font-black tracking-tighter text-white mb-16">
              YOUR {summary.periodLabel.toUpperCase()}<br/>
              <span className="text-white/40">IN COMMITS</span>
            </h1>

            {/* Bento Grid */}
            <div className="grid grid-cols-2 gap-6">
              <div className="col-span-2 rounded-[32px] bg-white/5 p-10 border border-white/10 backdrop-blur-md">
                <div className="font-mono text-8xl font-black tracking-tighter">{summary.xpLabel.replace(' XP', '')}</div>
                <div className="text-2xl font-medium text-white/60 uppercase tracking-widest mt-2">Skill XP Earned</div>
              </div>
              
              {[
                { label: 'Commits', value: summary.commitCount },
                { label: summary.timeLabel || 'Focus', value: summary.focusLabel },
                { label: 'Active Days', value: summary.activeDays },
                { label: 'Streak', value: `${summary.momentum.currentRunDays}d` },
              ].map((stat, i) => (
                <div key={i} className="rounded-[32px] bg-white/5 p-8 border border-white/10 backdrop-blur-md">
                  <div className="text-sm uppercase tracking-widest text-white/50 font-bold mb-2">{stat.label}</div>
                  <div className="font-mono text-4xl font-bold">{stat.value}</div>
                </div>
              ))}
            </div>
          </section>

          {/* Footer */}
          <footer className="mt-12 flex items-end justify-between">
            <div className="flex flex-col gap-3">
              <div className="text-sm text-white/50 font-mono tracking-widest uppercase">Commit Activity</div>
              <div className="grid gap-1.5" style={{ gridTemplateRows: 'repeat(7, 1fr)', gridAutoFlow: 'column' }}>
                {heatDays.map((dateKey) => (
                  <div
                    key={dateKey}
                    className={`h-4 w-4 rounded-sm ${HEAT_CLASSES[heatLevel(summary.byDate[dateKey]?.heat ?? 0)]}`}
                  />
                ))}
              </div>
            </div>
            <div className="font-mono text-2xl text-white/70 uppercase tracking-widest text-right">
              levelgit.app<br/>U/{username}
            </div>
          </footer>
        </div>
      </article>
    </div>
  )
})

export default WrappedPoster
