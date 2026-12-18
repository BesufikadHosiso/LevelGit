export const FOCUS_PRESETS = [10, 25, 50]
export const FOCUS_MIN_ACTIVE_MINUTES = 10
export const FOCUS_STORAGE_KEY = 'levelgit.focus.timer'
export const FOCUS_PREFS_KEY = 'levelgit.focus.prefs'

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

export function clampMinutes(minutes) {
  const value = Number(minutes)
  if (!Number.isFinite(value)) return null
  const rounded = Math.round(value)
  if (rounded < 1 || rounded > 600) return null
  return rounded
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

export function formatClock(remainingMs) {
  const safe = Math.max(0, Number(remainingMs) || 0)
  const totalSeconds = Math.ceil(safe / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export function computeRemainingMs(timer, now = Date.now()) {
  if (!timer) return 0
  if (timer.status === 'paused') {
    return Math.max(0, Number(timer.remainingMs) || 0)
  }
  return Math.max(0, Number(timer.endAt) - now)
}

export function createRunningTimer({ minutes, energy = '', now = Date.now() }) {
  const validMinutes = clampMinutes(minutes) ?? 25
  const totalMs = validMinutes * 60 * 1000
  return {
    status: 'running',
    minutes: validMinutes,
    energy: energy || '',
    startedAt: now,
    endAt: now + totalMs,
    remainingMs: totalMs,
  }
}

export function pauseTimer(timer, now = Date.now()) {
  if (!timer) return null
  if (timer.status === 'paused') return timer
  const remainingMs = computeRemainingMs(timer, now)
  if (remainingMs <= 0) return null
  return {
    ...timer,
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
    status: 'running',
    endAt: now + remainingMs,
  }
}

export function elapsedMs(timer, now = Date.now()) {
  if (!timer) return 0
  const totalMs = timer.minutes * 60 * 1000
  return Math.min(totalMs, Math.max(0, totalMs - computeRemainingMs(timer, now)))
}

export function earlyFinishMinutes(timer, now = Date.now()) {
  const minutes = Math.round(elapsedMs(timer, now) / 60000)
  return Math.max(1, Math.min(timer?.minutes ?? 1, minutes))
}

export function buildFocusSessionPayload(timer, { natural = true, now = Date.now() } = {}) {
  if (!timer) return null
  if (natural) {
    const startedAt = Number(timer.startedAt) || now
    const endedAt = Number(timer.endAt) || now
    return {
      started_at: new Date(startedAt).toISOString(),
      ended_at: new Date(endedAt).toISOString(),
      duration_minutes: timer.minutes,
    }
  }
  return {
    started_at: new Date(Number(timer.startedAt) || now).toISOString(),
    ended_at: new Date(now).toISOString(),
    duration_minutes: earlyFinishMinutes(timer, now),
  }
}

export function normalizeTimer(raw) {
  if (!raw || typeof raw !== 'object') return null
  const minutes = clampMinutes(raw.minutes)
  const startedAt = Number(raw.startedAt)
  const energy = ['low', 'medium', 'high'].includes(raw.energy) ? raw.energy : ''
  if (!minutes || !Number.isFinite(startedAt) || startedAt <= 0) return null

  if (raw.status === 'running') {
    const endAt = Number(raw.endAt)
    if (!Number.isFinite(endAt) || endAt <= 0) return null
    return {
      status: 'running',
      minutes,
      energy,
      startedAt,
      endAt,
      remainingMs: Math.max(0, endAt - startedAt),
    }
  }

  if (raw.status === 'paused') {
    const remainingMs = Number(raw.remainingMs)
    if (!Number.isFinite(remainingMs) || remainingMs <= 0) return null
    const totalMs = minutes * 60 * 1000
    if (remainingMs > totalMs) return null
    return {
      status: 'paused',
      minutes,
      energy,
      startedAt,
      endAt: null,
      remainingMs,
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

export function writeStoredTimer(timer, storage) {
  const store = getStorage(storage)
  if (!store) return
  try {
    if (!timer) store.removeItem(FOCUS_STORAGE_KEY)
    else store.setItem(FOCUS_STORAGE_KEY, JSON.stringify(timer))
  } catch {
    // storage may be unavailable; the timer still runs in memory
  }
}

export function readFocusPrefs(storage) {
  const store = getStorage(storage)
  const fallback = { energy: '', minutes: 25 }
  if (!store) return fallback
  try {
    const raw = store.getItem(FOCUS_PREFS_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    return {
      energy: ['low', 'medium', 'high'].includes(parsed?.energy) ? parsed.energy : '',
      minutes: clampMinutes(parsed?.minutes) ?? 25,
    }
  } catch {
    return fallback
  }
}

export function writeFocusPrefs(prefs, storage) {
  const store = getStorage(storage)
  if (!store) return
  try {
    store.setItem(
      FOCUS_PREFS_KEY,
      JSON.stringify({
        energy: ['low', 'medium', 'high'].includes(prefs?.energy) ? prefs.energy : '',
        minutes: clampMinutes(prefs?.minutes) ?? 25,
      }),
    )
  } catch {
    // storage may be unavailable
  }
}
