export const FOCUS_PRESETS = [10, 25, 50]
export const FOCUS_QUICK_MINUTES = [10, 25, 50, 90]
export const FOCUS_MIN_ACTIVE_MINUTES = 10
export const FOCUS_STORAGE_KEY = 'levelgit.focus.timer'
export const FOCUS_PREFS_KEY = 'levelgit.focus.prefs'

export const FOCUS_MIN_TOTAL_MS = 60 * 1000
export const FOCUS_MAX_TOTAL_MS = 4 * 60 * 60 * 1000
export const FOCUS_MAX_MINUTES = 240
// Legacy stored timers/sessions may be larger (old max 600). Accept on read, cap new selections to 4h.
export const FOCUS_LEGACY_MAX_TOTAL_MS = 10 * 60 * 60 * 1000
export const FOCUS_SAVE_MAX_MINUTES = 600

export const ENERGY_FOCUS_MINUTES = {
  low: 10,
  medium: 25,
  high: 50,
}

export const ENERGY_OPTIONS = [
  { value: 'low', label: 'Low', minutes: 10, hint: 'A short 10-minute block to get started.' },
  { value: 'medium', label: 'Medium', minutes: 25, hint: 'A steady 25-minute session.' },
  { value: 'high', label: 'High', minutes: 50, hint: 'A deep 50-minute block.' },
]

function toFiniteNumber(value) {
  const n = Number(value)
  return Number.isFinite(n) ? n : null
}

export function clampMinutes(minutes, { max = FOCUS_MAX_MINUTES } = {}) {
  const value = toFiniteNumber(minutes)
  if (value == null) return null
  const rounded = Math.round(value)
  if (rounded < 1 || rounded > max) return null
  return rounded
}

export function clampTotalMs(totalMs, { max = FOCUS_MAX_TOTAL_MS } = {}) {
  const value = toFiniteNumber(totalMs)
  if (value == null) return null
  const rounded = Math.round(value)
  if (rounded < FOCUS_MIN_TOTAL_MS || rounded > max) return null
  return rounded
}

export function totalMsFromParts({ hours = 0, minutes = 0, seconds = 0 } = {}) {
  const h = Math.max(0, Math.floor(toFiniteNumber(hours) ?? 0))
  const m = Math.max(0, Math.floor(toFiniteNumber(minutes) ?? 0))
  const s = Math.max(0, Math.floor(toFiniteNumber(seconds) ?? 0))
  return clampTotalMs((h * 3600 + m * 60 + s) * 1000)
}

export function splitTotalMs(totalMs) {
  const safe = Math.max(0, Math.round(toFiniteNumber(totalMs) ?? 0))
  const totalSeconds = Math.floor(safe / 1000)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  return { hours, minutes, seconds }
}

export function minutesFromMs(totalMs, { min = 1, max = FOCUS_MAX_MINUTES } = {}) {
  const value = Math.max(0, toFiniteNumber(totalMs) ?? 0)
  const rounded = Math.round(value / 60000)
  return Math.max(min, Math.min(max, rounded || 0))
}

export function durationMinutesForSave(totalMs) {
  const value = Math.max(0, toFiniteNumber(totalMs) ?? 0)
  // Round to whole minutes for DB integer column; minimum 1 minute.
  const rounded = Math.round(value / 60000)
  return Math.max(1, Math.min(FOCUS_SAVE_MAX_MINUTES, rounded || (value > 0 ? 1 : 1)))
}

export function suggestFocusMinutes({ energy, hour } = {}) {
  if (energy && ENERGY_FOCUS_MINUTES[energy]) return ENERGY_FOCUS_MINUTES[energy]
  const h = Number(hour)
  if (Number.isFinite(h)) {
    if (h < 6 || h >= 22) return 10
    if (h >= 13 && h < 18) return 25
  }
  return 25
}

export function suggestFocusMs({ energy, hour } = {}) {
  return suggestFocusMinutes({ energy, hour }) * 60 * 1000
}

export function formatClock(totalMs, { style = 'auto' } = {}) {
  const safe = Math.max(0, toFiniteNumber(totalMs) ?? 0)
  const totalSeconds = Math.ceil(safe / 1000)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  const showHours = style === 'hhmmss' || (style === 'auto' && hours > 0)
  if (showHours) {
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
  }
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export function formatEndsAt(timestamp) {
  const date = timestamp instanceof Date ? timestamp : new Date(timestamp)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

export function computeRemainingMs(timer, now = Date.now()) {
  if (!timer) return 0
  if (timer.status === 'paused') {
    return Math.max(0, Number(timer.remainingMs) || 0)
  }
  return Math.max(0, Number(timer.endAt) - now)
}

export function getTimerTotalMs(timer) {
  if (!timer) return 0
  const durationMs = toFiniteNumber(timer.durationMs)
  if (durationMs && durationMs > 0) return durationMs
  const minutes = clampMinutes(timer.minutes)
  return (minutes ?? 25) * 60 * 1000
}

export function createRunningTimer({ minutes, totalMs, energy = '', now = Date.now() }) {
  const durationMs =
    clampTotalMs(totalMs) ??
    ((clampMinutes(minutes) ?? 25) * 60 * 1000)
  return {
    status: 'running',
    minutes: minutesFromMs(durationMs),
    durationMs,
    energy: energy || '',
    startedAt: now,
    endAt: now + durationMs,
    remainingMs: durationMs,
    addedMs: 0,
  }
}

export function pauseTimer(timer, now = Date.now()) {
  if (!timer) return null
  if (timer.status === 'paused') return timer
  const remainingMs = computeRemainingMs(timer, now)
  if (remainingMs <= 0) return null
  return {
    ...timer,
    durationMs: getTimerTotalMs(timer),
    status: 'paused',
    endAt: null,
    remainingMs,
  }
}

export function resumeTimer(timer, now = Date.now()) {
  if (!timer) return null
  if (timer.status === 'running') return timer
  const remainingMs = Math.max(0, Number(timer.remainingMs) || 0)
  if (remainingMs <= 0) return null
  return {
    ...timer,
    durationMs: getTimerTotalMs(timer),
    status: 'running',
    endAt: now + remainingMs,
  }
}

export function elapsedMs(timer, now = Date.now()) {
  if (!timer) return 0
  const totalMs = getTimerTotalMs(timer)
  return Math.min(totalMs, Math.max(0, totalMs - computeRemainingMs(timer, now)))
}

export function earlyFinishMinutes(timer, now = Date.now()) {
  return durationMinutesForSave(elapsedMs(timer, now))
}

export function canAddTime(timer, addMs = 5 * 60 * 1000) {
  if (!timer) return false
  return getTimerTotalMs(timer) + addMs <= FOCUS_MAX_TOTAL_MS
}

export function addTimeToTimer(timer, addMs = 5 * 60 * 1000, now = Date.now()) {
  if (!timer) return timer
  const amount = Math.max(0, Math.round(toFiniteNumber(addMs) ?? 0))
  if (amount === 0) return timer
  const currentTotal = getTimerTotalMs(timer)
  const nextTotal = Math.min(FOCUS_MAX_TOTAL_MS, currentTotal + amount)
  const actualAdd = nextTotal - currentTotal
  if (actualAdd <= 0) return { ...timer, durationMs: currentTotal }

  if (timer.status === 'paused') {
    const remainingMs = Math.max(0, Number(timer.remainingMs) || 0) + actualAdd
    return {
      ...timer,
      durationMs: nextTotal,
      minutes: minutesFromMs(nextTotal),
      remainingMs,
      addedMs: (Number(timer.addedMs) || 0) + actualAdd,
    }
  }

  const remainingMs = computeRemainingMs(timer, now) + actualAdd
  return {
    ...timer,
    durationMs: nextTotal,
    minutes: minutesFromMs(nextTotal),
    endAt: now + remainingMs,
    remainingMs,
    addedMs: (Number(timer.addedMs) || 0) + actualAdd,
  }
}

export function buildFocusSessionPayload(timer, { natural = true, now = Date.now() } = {}) {
  if (!timer) return null
  const startedAt = Number(timer.startedAt) || now
  if (natural) {
    const totalMs = getTimerTotalMs(timer)
    const endedAt = Number(timer.endAt) || (startedAt + totalMs)
    return {
      started_at: new Date(startedAt).toISOString(),
      ended_at: new Date(endedAt).toISOString(),
      duration_minutes: durationMinutesForSave(totalMs),
    }
  }
  const actualMs = elapsedMs(timer, now)
  return {
    started_at: new Date(startedAt).toISOString(),
    ended_at: new Date(now).toISOString(),
    duration_minutes: durationMinutesForSave(actualMs),
  }
}

export function normalizeTimer(raw) {
  if (!raw || typeof raw !== 'object') return null
  const startedAt = Number(raw.startedAt)
  const energy = ['low', 'medium', 'high'].includes(raw.energy) ? raw.energy : ''
  if (!Number.isFinite(startedAt) || startedAt <= 0) return null

  const durationMs =
    clampTotalMs(raw.durationMs, { max: FOCUS_LEGACY_MAX_TOTAL_MS }) ??
    ((clampMinutes(raw.minutes, { max: FOCUS_SAVE_MAX_MINUTES }) ?? null)
      ? (clampMinutes(raw.minutes, { max: FOCUS_SAVE_MAX_MINUTES }) * 60 * 1000)
      : null)
  if (!durationMs) return null
  const minutes = minutesFromMs(durationMs)
  const addedMs = Math.max(0, Number(raw.addedMs) || 0)

  if (raw.status === 'running') {
    const endAt = Number(raw.endAt)
    if (!Number.isFinite(endAt) || endAt <= 0) return null
    return {
      status: 'running',
      minutes,
      durationMs,
      energy,
      startedAt,
      endAt,
      remainingMs: Math.max(0, endAt - startedAt),
      addedMs,
    }
  }

  if (raw.status === 'paused') {
    const remainingMs = Number(raw.remainingMs)
    if (!Number.isFinite(remainingMs) || remainingMs <= 0) return null
    if (remainingMs > durationMs) return null
    return {
      status: 'paused',
      minutes,
      durationMs,
      energy,
      startedAt,
      endAt: null,
      remainingMs,
      addedMs,
    }
  }

  return null
}

function getStorage(storage) {
  if (storage) return storage
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null
  }
}

export function readStoredTimer(storage) {
  const store = getStorage(storage)
  if (!store) return null
  try {
    const raw = store.getItem(FOCUS_STORAGE_KEY)
    if (!raw) return null
    return normalizeTimer(JSON.parse(raw))
  } catch {
    return null
  }
}

/** Single authoritative status for a timer at a given wall-clock instant. */
export function getTimerStatus(timer, now = Date.now()) {
  if (!timer) return 'idle'
  if (timer.status === 'paused') {
    return Math.max(0, Number(timer.remainingMs) || 0) > 0 ? 'paused' : 'idle'
  }
  return computeRemainingMs(timer, now) > 0 ? 'running' : 'expired'
}

/**
 * Restores one authoritative session from storage. An expired running session
 * is cleared and returned as a payload so the caller can complete it exactly
 * once; paused/running sessions are restored with wall-clock accuracy.
 */
export function reconcileRestoredTimer(storage, now = Date.now()) {
  const timer = readStoredTimer(storage)
  const status = getTimerStatus(timer, now)
  if (status === 'expired') {
    writeStoredTimer(null, storage)
    return {
      timer: null,
      expiredTimer: timer,
      payload: buildFocusSessionPayload(timer, { natural: true, now: timer.endAt }),
    }
  }
  if (status === 'idle' && timer) {
    writeStoredTimer(null, storage)
  }
  return { timer: status === 'idle' ? null : timer, expiredTimer: null, payload: null }
}

export function writeStoredTimer(timer, storage) {
  const store = getStorage(storage)
  if (!store) return
  try {
    const serialized = timer ? JSON.stringify(timer) : null
    // Avoid redundant writes (and cross-tab storage events) when state is unchanged.
    if (store.getItem(FOCUS_STORAGE_KEY) === serialized) return
    if (!serialized) store.removeItem(FOCUS_STORAGE_KEY)
    else store.setItem(FOCUS_STORAGE_KEY, serialized)
  } catch {
    // storage may be unavailable; the timer still runs in memory
  }
}

export function readFocusPrefs(storage) {
  const store = getStorage(storage)
  const fallback = { energy: '', minutes: 25, lastTotalMs: 25 * 60 * 1000 }
  if (!store) return fallback
  try {
    const raw = store.getItem(FOCUS_PREFS_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    const lastTotalMs =
      clampTotalMs(parsed?.lastTotalMs, { max: FOCUS_LEGACY_MAX_TOTAL_MS }) ??
      ((clampMinutes(parsed?.minutes, { max: FOCUS_SAVE_MAX_MINUTES }) ?? 25) * 60 * 1000)
    const clamped = clampTotalMs(lastTotalMs, { max: FOCUS_MAX_TOTAL_MS }) ?? (25 * 60 * 1000)
    return {
      energy: ['low', 'medium', 'high'].includes(parsed?.energy) ? parsed.energy : '',
      minutes: minutesFromMs(clamped),
      lastTotalMs: clamped,
    }
  } catch {
    return fallback
  }
}

export function writeFocusPrefs(prefs, storage) {
  const store = getStorage(storage)
  if (!store) return
  try {
    const lastTotalMs =
      clampTotalMs(prefs?.lastTotalMs, { max: FOCUS_MAX_TOTAL_MS }) ??
      ((clampMinutes(prefs?.minutes, { max: FOCUS_MAX_MINUTES }) ?? 25) * 60 * 1000)
    store.setItem(
      FOCUS_PREFS_KEY,
      JSON.stringify({
        energy: ['low', 'medium', 'high'].includes(prefs?.energy) ? prefs.energy : '',
        minutes: minutesFromMs(lastTotalMs),
        lastTotalMs,
      }),
    )
  } catch {
    // storage may be unavailable
  }
}
