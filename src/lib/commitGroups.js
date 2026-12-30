import { addDaysToKey, dateKeyInTimeZone, formatDateKey, formatDuration } from './dates'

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
  const values = Array.from({ length: days }, (_, index) => {
    const key = addDaysToKey(startKey, index)
    const total = totals.get(key) || { count: 0, minutes: 0 }
    return { key, ...total, isFuture: key > todayKey }
  })
  const maxMinutes = Math.max(1, ...values.map((day) => day.minutes))
  return values.map((day) => ({
    ...day,
    level: day.count === 0 ? 0 : day.minutes === 0 ? 1 : Math.min(4, Math.ceil((day.minutes / maxMinutes) * 4)),
  }))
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
