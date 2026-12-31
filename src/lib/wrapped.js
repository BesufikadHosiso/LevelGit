import { addDaysToKey, dateKeyInTimeZone, formatCount, formatDuration } from './dates.js'
import { commitXp, sumCommitXp } from './levels.js'
import { buildDailyActivity, computeMomentum, getActiveDates } from './momentum.js'

export const WRAPPED_PERIODS = {
  week: { label: 'Week', days: 7 },
  month: { label: 'Month', days: 30 },
}

export function isWrappedPeriod(value) {
  return value === 'week' || value === 'month'
}

export function wrappedStartKey(todayKey, period) {
  const days = WRAPPED_PERIODS[period]?.days ?? WRAPPED_PERIODS.month.days
  return addDaysToKey(todayKey, -(days - 1))
}

export function summarizeWrapped({
  commits = [],
  focusSessions = [],
  githubActivity = [],
  skillLevels = [],
  profile = null,
  period = 'month',
  todayKey,
  timeZone = 'UTC',
  includeFocus = true,
}) {
  const startKey = wrappedStartKey(todayKey, period)
  const inRange = (key) => Boolean(key) && key >= startKey && key <= todayKey

  const periodCommits = commits.filter((commit) =>
    inRange(dateKeyInTimeZone(commit.committed_at, timeZone)),
  )
  const periodSessions = focusSessions.filter((session) =>
    inRange(dateKeyInTimeZone(session.ended_at || session.started_at, timeZone)),
  )
  const periodGithub = githubActivity.filter((row) => inRange(row.date))

  const focusMinutes = periodSessions.reduce(
    (total, session) => total + Math.max(0, Number(session.duration_minutes) || 0),
    0,
  )
  const commitMinutes = periodCommits.reduce(
    (total, commit) => total + Math.max(0, Number(commit.duration_minutes) || 0),
    0,
  )
  const showFocus = includeFocus && focusMinutes > 0
  const displayMinutes = showFocus ? focusMinutes : commitMinutes
  const githubCount = periodGithub.reduce(
    (total, row) => total + Math.max(0, Number(row.contribution_count) || 0),
    0,
  )
  const xp = sumCommitXp(periodCommits)

  const byDate = buildDailyActivity({ commits, focusSessions, githubActivity, timeZone })
  const activeDates = getActiveDates(byDate)
  const momentum = computeMomentum({
    activeDates,
    startedOn: profile?.momentum_started_on,
    today: todayKey,
  })

  // Rank skills only from commits inside the selected Wrapped period.
  // Lifetime skill XP would misrepresent a period-specific recap.
  const periodSkillTotals = new Map()
  for (const commit of periodCommits) {
    const xpForCommit = commitXp(commit)
    for (const skill of commit.skills || []) {
      const current = periodSkillTotals.get(skill.id) || {
        id: skill.id,
        name: skill.name,
        xp: 0,
        commitCount: 0,
      }
      current.xp += xpForCommit
      current.commitCount += 1
      periodSkillTotals.set(skill.id, current)
    }
  }
  const topSkills = [...periodSkillTotals.values()]
    .sort((a, b) => b.xp - a.xp)
    .slice(0, 3)

  return {
    period,
    periodLabel: WRAPPED_PERIODS[period]?.label ?? WRAPPED_PERIODS.month.label,
    startKey,
    endKey: todayKey,
    commits: periodCommits,
    commitCount: periodCommits.length,
    focusMinutes,
    focusLabel: formatDuration(displayMinutes) || '0 min',
    timeLabel: showFocus ? 'Focus time' : 'Commit time',
    githubCount,
    xp,
    xpLabel: formatCount(xp),
    activeDays: new Set(
      periodCommits
        .map((commit) => dateKeyInTimeZone(commit.committed_at, timeZone))
        .filter(inRange),
    ).size,
    momentum,
    topSkills,
    byDate,
  }
}
