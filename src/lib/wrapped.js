import { addDaysToKey, dateKeyInTimeZone, formatCount, formatDuration, formatLongDateKey } from './dates.js'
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

function dayTotalMinutes({ commitMinutes = 0, focusMinutes = 0, linkedFocusMinutes = 0 }) {
  // Count focus-session minutes once: count all commit minutes, plus focus
  // minutes from sessions not already represented by a linked commit.
  const unlinkedFocusMinutes = Math.max(0, focusMinutes - linkedFocusMinutes)
  return commitMinutes + unlinkedFocusMinutes
}

/**
 * Pick the strongest day in a range.
 * Ranking: total commit+focus minutes (no double-counting linked sessions),
 * then commit count, then latest date.
 */
export function pickBestDay({
  commits = [],
  focusSessions = [],
  startKey,
  endKey,
  timeZone = 'UTC',
} = {}) {
  if (!startKey || !endKey) return null
  const inRange = (key) => Boolean(key) && key >= startKey && key <= endKey
  const days = new Map()

  const ensure = (key) => {
    if (!days.has(key)) {
      days.set(key, { dateKey: key, commitCount: 0, commitMinutes: 0, focusMinutes: 0, linkedFocusMinutes: 0 })
    }
    return days.get(key)
  }

  const linkedSessionIds = new Set()
  for (const commit of commits) {
    const key = dateKeyInTimeZone(commit.committed_at, timeZone)
    if (!inRange(key)) continue
    const day = ensure(key)
    day.commitCount += 1
    day.commitMinutes += Math.max(0, Number(commit.duration_minutes) || 0)
    if (commit.focus_session_id) linkedSessionIds.add(commit.focus_session_id)
  }
  // Also treat sessions that point at a commit as linked (focus_sessions.commit_id).
  for (const session of focusSessions) {
    if (session?.commit_id) linkedSessionIds.add(session.id)
  }

  for (const session of focusSessions) {
    const key = dateKeyInTimeZone(session.ended_at || session.started_at, timeZone)
    if (!inRange(key)) continue
    const minutes = Math.max(0, Number(session.duration_minutes) || 0)
    const day = ensure(key)
    day.focusMinutes += minutes
    if (session.id && linkedSessionIds.has(session.id)) {
      day.linkedFocusMinutes += minutes
    }
  }

  let best = null
  for (const day of days.values()) {
    const totalMinutes = dayTotalMinutes(day)
    const candidate = { ...day, totalMinutes }
    // Ignore days with no actual signal.
    if (candidate.commitCount === 0 && candidate.totalMinutes === 0) continue
    if (
      !best ||
      candidate.totalMinutes > best.totalMinutes ||
      (candidate.totalMinutes === best.totalMinutes && candidate.commitCount > best.commitCount) ||
      (candidate.totalMinutes === best.totalMinutes && candidate.commitCount === best.commitCount && candidate.dateKey > best.dateKey)
    ) {
      best = candidate
    }
  }
  return best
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

  const bestDay = pickBestDay({
    commits,
    focusSessions,
    startKey,
    endKey: todayKey,
    timeZone,
  })
  const bestDaySummary = bestDay
    ? {
        ...bestDay,
        label: formatLongDateKey(bestDay.dateKey),
        shortLabel: bestDay.dateKey,
        minutesLabel: formatDuration(bestDay.totalMinutes) || '0 min',
      }
    : null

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
    bestDay: bestDaySummary,
    byDate,
  }
}

