import { addDaysToKey, dateKeyInTimeZone, formatDateKey, formatDuration } from './dates.js'

export function groupCommitsByDay(commits = [], timeZone = 'UTC', todayKey) {
  const groups = new Map()
  for (const commit of commits) {
    const key = dateKeyInTimeZone(commit.committed_at, timeZone)
    if (!key) continue
    if (!groups.has(key)) groups.set(key, { key, commits: [], minutes: 0 })
    const group = groups.get(key)
    group.commits.push(commit)
    group.minutes += Math.max(0, Number(commit.duration_minutes) || 0)
  }

  return [...groups.values()]
    .sort((a, b) => b.key.localeCompare(a.key))
    .map((group) => ({
      ...group,
      label:
        group.key === todayKey
          ? 'Today'
          : group.key === addDaysToKey(todayKey, -1)
            ? 'Yesterday'
            : formatDateKey(group.key, { includeYear: false }),
      countLabel: `${group.commits.length} ${group.commits.length === 1 ? 'commit' : 'commits'}`,
      durationLabel: formatDuration(group.minutes),
    }))
}

// Intensity buckets are absolute so a cell means the same thing no matter which
// range is on screen. A commit without a logged duration still counts as 15 min.
export const ACTIVITY_LEVEL_MINUTES = [1, 30, 60, 120]

export function activityLevel(count, minutes) {
  if (!count) return 0
  const score = Math.max(0, Number(minutes) || 0) + count * 15
  let level = 0
  for (const threshold of ACTIVITY_LEVEL_MINUTES) {
    if (score >= threshold) level += 1
  }
  return Math.min(4, Math.max(1, level))
}

// Returns consecutive Sunday-first weeks ending on the Saturday of the current week.
export function buildActivityDays(commits = [], timeZone = 'UTC', todayKey, days = 112) {
  const totals = new Map()
  for (const commit of commits) {
    const key = dateKeyInTimeZone(commit.committed_at, timeZone)
    if (!key) continue
    const current = totals.get(key) || { count: 0, minutes: 0 }
    current.count += 1
    current.minutes += Math.max(0, Number(commit.duration_minutes) || 0)
    totals.set(key, current)
  }

  const weekday = new Date(`${todayKey}T12:00:00Z`).getUTCDay()
  const startKey = addDaysToKey(todayKey, -(days - 7 + weekday))
  return Array.from({ length: days }, (_, index) => {
    const key = addDaysToKey(startKey, index)
    const total = totals.get(key) || { count: 0, minutes: 0 }
    return {
      key,
      ...total,
      weekday: index % 7,
      isToday: key === todayKey,
      isFuture: key > todayKey,
      level: key > todayKey ? 0 : activityLevel(total.count, total.minutes),
    }
  })
}

export function chunkWeeks(days = []) {
  const weeks = []
  for (let index = 0; index < days.length; index += 7) weeks.push(days.slice(index, index + 7))
  return weeks
}

// Labels sit on the week containing the 1st; partial first months are labelled
// only when they have enough separation from the next month.
export function buildMonthLabels(weeks = [], { minGap = 3, minTail = 2, locale } = {}) {
  const format = new Intl.DateTimeFormat(locale, { month: 'short', timeZone: 'UTC' })
  const candidates = []
  weeks.forEach((week, index) => {
    const first = week.find((day) => day.key.endsWith('-01'))
    if (first) candidates.push({ index, key: first.key })
    else if (index === 0 && week[0]) candidates.push({ index, key: week[0].key, partial: true })
  })

  const labels = []
  candidates.forEach((candidate, position) => {
    if (weeks.length - candidate.index < minTail) return
    const next = candidates[position + 1]
    if (candidate.partial && next && next.index - candidate.index < minGap) return
    const previous = labels.at(-1)
    if (previous && candidate.index - previous.index < minGap) return
    labels.push({
      index: candidate.index,
      label: format.format(new Date(`${candidate.key}T12:00:00Z`)),
    })
  })
  return labels
}

export function monthlyCommitSummary(commits = [], timeZone = 'UTC', todayKey) {
  const month = todayKey.slice(0, 7)
  const current = commits.filter((commit) =>
    dateKeyInTimeZone(commit.committed_at, timeZone).startsWith(month),
  )
  const minutes = current.reduce(
    (total, commit) => total + Math.max(0, Number(commit.duration_minutes) || 0),
    0,
  )
  const hours = Math.round((minutes / 60) * 10) / 10
  return { count: current.length, minutes, hours }
}
