import { Sparkles, Trophy } from 'lucide-react'
import Card from '../ui/Card'
import EmptyState from '../ui/EmptyState'
import { cn } from '../../lib/utils'
import { formatCount } from '../../lib/dates'

const TopSkillsCard = ({ skills = [], maxXp = 1 }) => {
  const totalXp = skills.reduce((total, skill) => total + (Number(skill.xp) || 0), 0)
  const topSkill = skills[0]

  return (
    <Card
      as="section"
      className="p-5 sm:p-7 relative overflow-hidden backdrop-blur-xl bg-surface/90 border border-border transition-all duration-300 hover:border-border-strong group"
      padded={false}
      aria-labelledby="top-skills-heading"
    >
      {/* Apple-grade subtle ambient background glow */}
      <div className="absolute -top-24 -right-24 w-48 h-48 bg-indigo/10 rounded-full blur-3xl pointer-events-none transition-opacity duration-500 group-hover:opacity-100 opacity-60" aria-hidden="true" />

      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-soft text-indigo" aria-hidden="true">
              <Sparkles className="h-4 w-4" />
            </span>
            <h2 id="top-skills-heading" className="text-sm font-semibold tracking-wide uppercase text-muted">
              Top Skills
            </h2>
          </div>
          <p className="mt-3 flex items-baseline gap-2.5">
            <span className="font-mono text-4xl sm:text-5xl font-semibold leading-none tracking-tight text-ink tabular-nums">
              {formatCount(totalXp)}
            </span>
            <span className="text-sm font-medium text-muted">total skill XP</span>
          </p>
        </div>

        {topSkill && (
          <div className="hidden sm:flex flex-col items-end text-right">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-indigo bg-indigo-soft px-2.5 py-1 rounded-full">
              <Trophy className="h-3 w-3" />
              Leading Skill
            </span>
            <span className="mt-1.5 font-semibold text-sm text-ink truncate max-w-[140px]">
              {topSkill.name}
            </span>
            <span className="font-mono text-xs text-muted">
              Level {topSkill.level} · {formatCount(topSkill.xp)} XP
            </span>
          </div>
        )}
      </div>

      <p className="mt-3 text-sm leading-relaxed text-muted">
        Ranked by verified experience from tagged commits across all repositories.
      </p>

      {skills.length > 0 ? (
        <ol className="mt-6 space-y-3">
          {skills.map((skill, index) => {
            const xp = Number(skill.xp) || 0
            const percentage = Math.min(100, Math.max(4, Math.round((xp / maxXp) * 100)))

            return (
              <li 
                key={skill.skill_id} 
                className="p-3.5 rounded-xl bg-surface-2/60 border border-border/60 transition-all duration-200 hover:bg-surface-2 hover:border-border-strong flex flex-col gap-2.5"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={cn(
                        'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg',
                        index === 0 ? 'bg-indigo text-on-accent font-semibold shadow-sm' : 'bg-surface text-muted border border-border font-mono text-xs',
                      )}
                      aria-hidden="true"
                    >
                      {index + 1}
                    </span>
                    <span className="min-w-0 font-semibold text-ink truncate text-sm sm:text-base">
                      {skill.name}
                    </span>
                  </div>

                  <div className="flex items-baseline gap-2 shrink-0">
                    <span className="font-mono text-xs font-medium text-muted">
                      Lvl {skill.level}
                    </span>
                    <span className="font-mono text-sm font-semibold text-ink tabular-nums">
                      {formatCount(xp)} XP
                    </span>
                  </div>
                </div>

                {/* Apple-style sleek segmented progress track */}
                <div className="relative h-2 w-full bg-surface rounded-full overflow-hidden border border-border/40">
                  <div 
                    className="absolute top-0 left-0 bottom-0 bg-gradient-to-r from-indigo/80 to-indigo rounded-full transition-all duration-700 ease-out"
                    style={{ width: `${percentage}%` }}
                    aria-hidden="true"
                  />
                </div>

                <div className="flex items-center justify-between text-xs text-muted px-0.5">
                  <span>{formatCount(skill.commit_count)} {skill.commit_count === 1 ? 'commit' : 'commits'} logged</span>
                  <span className="font-mono text-[11px] text-faint">{percentage}% of max XP</span>
                </div>
              </li>
            )
          })}
        </ol>
      ) : (
        <EmptyState
          icon={Sparkles}
          showBox={false}
          title="No skill XP recorded yet"
          description="Tag your commits with technologies to build your verified skill tree."
          className="mt-6 p-6 rounded-2xl bg-surface-2/50 border border-dashed border-border"
        />
      )}
    </Card>
  )
}

export default TopSkillsCard
