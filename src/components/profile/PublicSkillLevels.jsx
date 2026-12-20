import { levelProgress } from '../../lib/levels'
import { formatCount } from '../../lib/dates'

const PublicSkillLevels = ({ skills = [] }) => {
  if (skills.length === 0) {
    return (
      <p className="mt-4 text-sm leading-relaxed text-muted">
        No skill levels yet. The first tagged commit will start one.
      </p>
    )
  }

  return (
    <ol className="mt-5 space-y-5">
      {skills.map((skill) => {
        const xp = Number(skill.xp) || 0
        const progress = levelProgress(xp)
        return (
          <li key={skill.skill_id || skill.id} className="min-w-0">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-sm">
              <span className="font-medium text-ink break-words">{skill.name}</span>
              <span className="font-mono text-xs text-muted">
                Level {progress.level} · {formatCount(xp)} XP
              </span>
            </div>
            <progress
              className="progress-track progress-track--indigo mt-2 block w-full"
              value={Math.round(progress.progress * 100)}
              max={100}
              aria-label={`${skill.name} level ${progress.level}, ${formatCount(xp)} XP`}
            />
            <p className="mt-1.5 text-xs text-muted">
              {formatCount(skill.commit_count)} tagged{' '}
              {skill.commit_count === 1 ? 'commit' : 'commits'}
            </p>
          </li>
        )
      })}
    </ol>
  )
}

export default PublicSkillLevels
