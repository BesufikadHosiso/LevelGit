const DAY_MS = 24 * 60 * 60 * 1000

function safeTimeZone(timeZone) {
  const candidate = timeZone || 'UTC'
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: candidate }).format(new Date())
    return candidate
  } catch {
    return 'UTC'
  }
}

export function getProfileTimeZone(profile) {
  return safeTimeZone(
    profile?.timezone ||
      (typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : 'UTC'),
  )
}

export function dateKeyInTimeZone(date, timeZone = 'UTC') {
  const value = date instanceof Date ? date : new Date(date)
  if (Number.isNaN(value.getTime())) return ''
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: safeTimeZone(timeZone),
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(value)
  const map = {}
  for (const part of parts) {
    if (part.type !== 'literal') map[part.type] = part.value
  }
  return `${map.year}-${map.month}-${map.day}`
}

export function todayKeyInTimeZone(timeZone = 'UTC', now = new Date()) {
  return dateKeyInTimeZone(now, timeZone)
}

export function isDateKey(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
}

export function parseDateKey(dateKey) {
  const [year, month, day] = String(dateKey).split('-').map(Number)
  return { year, month, day }
}

export function dateKeyToUtcDate(dateKey) {
  const { year, month, day } = parseDateKey(dateKey)
  return new Date(Date.UTC(year, month - 1, day, 12, 0, 0))
}

export function addDaysToKey(dateKey, days) {
  const { year, month, day } = parseDateKey(dateKey)
  return new Date(Date.UTC(year, month - 1, day + days, 12, 0, 0)).toISOString().slice(0, 10)
}

export function diffDateKeys(a, b) {
  if (!isDateKey(a) || !isDateKey(b)) return 0
  return Math.round((dateKeyToUtcDate(a) - dateKeyToUtcDate(b)) / DAY_MS)
}

export function minBackdateKey(todayKey, days = 30) {
  return addDaysToKey(todayKey, -days)
}

/**
 * Returns the UTC instant for a wall-clock date/time in an IANA timezone.
 * Used for day boundaries so "today" follows the profile's timezone rather
 * than the browser's or UTC's.
 */
export function zonedDateTimeToUtc(dateKey, timeZone = 'UTC', hour = 0, minute = 0) {
  const { year, month, day } = parseDateKey(dateKey)
  const tz = safeTimeZone(timeZone)
  const guess = Date.UTC(year, month - 1, day, hour, minute, 0)
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  })

  const offsetAt = (timestamp) => {
    const parts = formatter.formatToParts(new Date(timestamp))
    const map = {}
    for (const part of parts) {
      if (part.type !== 'literal') map[part.type] = part.value
    }
    const asUtc = Date.UTC(
      Number(map.year),
      Number(map.month) - 1,
      Number(map.day),
      Number(map.hour),
      Number(map.minute),
      Number(map.second),
    )
    return asUtc - timestamp
  }

  let timestamp = guess - offsetAt(guess)
  timestamp = guess - offsetAt(timestamp)
  return new Date(timestamp)
}

export function formatDateKey(dateKey, { includeYear = true } = {}) {
  if (!isDateKey(dateKey)) return ''
  return new Intl.DateTimeFormat(undefined, {
    timeZone: 'UTC',
    month: 'short',
    day: 'numeric',
    ...(includeYear ? { year: 'numeric' } : {}),
  }).format(dateKeyToUtcDate(dateKey))
}

export function formatWeekRangeLabel(startKey, endKey) {
  if (!isDateKey(startKey) || !isDateKey(endKey)) return ''
  const start = parseDateKey(startKey)
  const end = parseDateKey(endKey)
  const sameMonth = start.year === end.year && start.month === end.month
  const sameYear = start.year === end.year
  const fmt = (dateKey, { month = 'short', year = false } = {}) =>
    new Intl.DateTimeFormat(undefined, {
      timeZone: 'UTC',
      month,
      ...(year ? { year: 'numeric' } : {}),
    }).format(dateKeyToUtcDate(dateKey))

  if (sameMonth) return fmt(endKey, { month: 'short', year: true })
  if (sameYear) return `${fmt(startKey, { month: 'short' })} – ${fmt(endKey, { month: 'short', year: true })}`
  return `${fmt(startKey, { month: 'short', year: true })} – ${fmt(endKey, { month: 'short', year: true })}`
}

export function formatLongDateKey(dateKey) {
  if (!isDateKey(dateKey)) return ''
  return new Intl.DateTimeFormat(undefined, {
    timeZone: 'UTC',
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(dateKeyToUtcDate(dateKey))
}

export function formatCommitTimestamp(iso, timeZone = 'UTC', now = new Date()) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return { dateLabel: '', timeLabel: '', label: '' }
  const tz = safeTimeZone(timeZone)
  const dayKey = dateKeyInTimeZone(date, tz)
  const todayKey = dateKeyInTimeZone(now, tz)
  const yesterdayKey = addDaysToKey(todayKey, -1)
  const diff = diffDateKeys(todayKey, dayKey)

  let dateLabel
  if (dayKey === todayKey) dateLabel = 'Today'
  else if (dayKey === yesterdayKey) dateLabel = 'Yesterday'
  else {
    dateLabel = new Intl.DateTimeFormat(undefined, {
      timeZone: tz,
      month: 'short',
      day: 'numeric',
      ...(Math.abs(diff) > 300 ? { year: 'numeric' } : {}),
    }).format(date)
  }

  const timeLabel = new Intl.DateTimeFormat(undefined, {
    timeZone: tz,
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)

  return { dateLabel, timeLabel, label: `${dateLabel} · ${timeLabel}` }
}

export function formatDuration(minutes) {
  const value = Number(minutes)
  if (!Number.isFinite(value) || value <= 0) return ''
  const total = Math.round(value)
  if (total < 60) return `${total} min`
  const hours = Math.floor(total / 60)
  const remainder = total % 60
  return remainder ? `${hours} hr ${remainder} min` : `${hours} hr`
}

export function formatCount(value) {
  return new Intl.NumberFormat().format(Number(value) || 0)
}
