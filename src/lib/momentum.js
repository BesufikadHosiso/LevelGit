import { addDaysToKey, dateKeyInTimeZone, diffDateKeys } from './dates.js'

export const FOCUS_MIN_ACTIVE_MINUTES = 10
export const INITIAL_FREEZES = 2
export const MAX_FREEZES = 3
export const FREEZE_EARN_EVERY = 7

/**
 * Roll commits, focus sessions, and GitHub activity into per-day records.
 *
 * - `active` (momentum): at least one commit that day.
 * - `heat` (contribution graph): commits + GitHub contributions.
 * Focus sessions are stored for time totals but do not make a day active.
 * All day boundaries use the profile's IANA timezone.
 */
export function buildDailyActivity({
  commits = [],
  focusSessions = [],
  githubActivity = [],
  timeZone = 'UTC',
} = {}) {
  const byDate = {}

  const ensure = (dateKey) => {
    if (!byDate[dateKey]) {
      byDate[dateKey] = {
        date: dateKey,
        commits: 0,
        focusMinutes: 0,
        github: 0,
        active: false,
        heat: 0,
      }
    }
    return byDate[dateKey]
  }

  for (const commit of commits) {
    const dateKey = dateKeyInTimeZone(commit.committed_at, timeZone)
    if (!dateKey) continue
    const day = ensure(dateKey)
    day.commits += 1
    day.active = true
  }

  for (const session of focusSessions) {
    const minutes = Number(session.duration_minutes) || 0
    if (minutes < FOCUS_MIN_ACTIVE_MINUTES) continue
    const dateKey = dateKeyInTimeZone(session.ended_at || session.started_at, timeZone)
    if (!dateKey) continue
    const day = ensure(dateKey)
    day.focusMinutes += minutes
  }

  for (const row of githubActivity) {
    const dateKey = row.date
    if (!dateKey) continue
    const count = Number(row.contribution_count) || 0
    if (count <= 0) continue
    const day = ensure(dateKey)
    day.github += count
  }

  for (const day of Object.values(byDate)) {
    day.heat = day.commits + day.github
  }

  return byDate
}

export function isActiveDay(day) {
  return Number(day?.commits) > 0
}

export function getActiveDates(byDate) {
  return Object.keys(byDate).filter((dateKey) => isActiveDay(byDate[dateKey]))
}

/**
 * Deterministic momentum/freeze simulation.
 *
 * Rules (docs/DATA_MODEL.md):
 * - Start with 2 freeze credits.
 * - Any past day after activity started without activity consumes 1 freeze.
 * - If no freezes remain, momentum pauses; history and levels stay intact.
 * - 7 consecutive active days earns +1 freeze, capped at 3.
 * - Today is never penalized while it is still in progress.
 */
export function computeMomentum({
  activeDates = [],
  startedOn = null,
  today,
  initialFreezes = INITIAL_FREEZES,
  maxFreezes = MAX_FREEZES,
  freezeEarnEvery = FREEZE_EARN_EVERY,
} = {}) {
  if (!today) {
    return {
      activeDays: 0,
      currentRunDays: 0,
      bestRunDays: 0,
      freezesRemaining: initialFreezes,
      freezesUsed: 0,
      freezesEarned: 0,
      paused: false,
      hasActivity: false,
      frozenDates: [],
      lastActiveOn: null,
      startedOn: null,
      today,
    }
  }

  const activeSet = new Set(
    (activeDates || []).filter((dateKey) => dateKey && diffDateKeys(today, dateKey) >= 0),
  )
  const earliestActive = Array.from(activeSet).sort()[0] || null
  const hasActivity = activeSet.size > 0

  let start = startedOn || earliestActive || today
  if (diffDateKeys(start, today) > 0) start = today

  let freezes = Math.max(0, Math.min(maxFreezes, initialFreezes))
  let freezesUsed = 0
  let freezesEarned = 0
  let activeDays = 0
  let currentRunDays = 0
  let bestRunDays = 0
  let consecutiveActive = 0
  let paused = false
  let seenActivity = false
  let lastActiveOn = null
  const frozenDates = []

  let cursor = start
  let guard = 0
  while (diffDateKeys(today, cursor) >= 0 && guard < 5000) {
    guard += 1
    const isActive = activeSet.has(cursor)
    const isToday = cursor === today

    if (isActive) {
      if (paused) {
        paused = false
        currentRunDays = 0
        consecutiveActive = 0
      }
      seenActivity = true
      activeDays += 1
      currentRunDays += 1
      consecutiveActive += 1
      lastActiveOn = cursor
      if (currentRunDays > bestRunDays) bestRunDays = currentRunDays

      if (consecutiveActive > 0 && consecutiveActive % freezeEarnEvery === 0) {
        if (freezes < maxFreezes) {
          freezes += 1
          freezesEarned += 1
        }
      }
    } else if (isToday) {
      // The day is still in progress; don't consume a freeze yet.
    } else if (seenActivity) {
      consecutiveActive = 0
      if (paused) {
        currentRunDays = 0
      } else if (freezes > 0) {
        freezes -= 1
        freezesUsed += 1
        frozenDates.push(cursor)
        currentRunDays += 1
        if (currentRunDays > bestRunDays) bestRunDays = currentRunDays
      } else {
        paused = true
        currentRunDays = 0
      }
    }

    cursor = addDaysToKey(cursor, 1)
  }

  return {
    activeDays,
    currentRunDays,
    bestRunDays,
    freezesRemaining: freezes,
    freezesUsed,
    freezesEarned,
    paused,
    hasActivity,
    frozenDates,
    lastActiveOn,
    startedOn: start,
    today,
  }
}

export function momentumStatusText(momentum) {
  if (!momentum) return ''
  if (momentum.paused) return 'Momentum paused — your history is safe.'
  if (!momentum.hasActivity) return 'Your first commit starts momentum.'
  const freezeLabel = `${momentum.freezesRemaining} ${
    momentum.freezesRemaining === 1 ? 'freeze' : 'freezes'
  } left`
  return `Momentum active · ${freezeLabel}`
}
