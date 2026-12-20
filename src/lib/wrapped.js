import { addDaysToKey, dateKeyInTimeZone, formatCount, formatDuration } from './dates.js'
import { sumCommitXp } from './levels.js'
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

  const topSkills = [...skillLevels]
    .sort((a, b) => (Number(b.xp) || 0) - (Number(a.xp) || 0))
    .slice(0, 3)
    .map((skill) => ({
      ...skill,
      xp: Number(skill.xp) || 0,
      commitCount: Number(skill.commit_count) || 0,
    }))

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
