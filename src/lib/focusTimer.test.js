import test from 'node:test'
import assert from 'node:assert/strict'
import {
  addTimeToTimer,
  buildFocusSessionPayload,
  canAddTime,
  clampTotalMs,
  computeRemainingMs,
  createRunningTimer,
  earlyFinishMinutes,
  elapsedMs,
  formatClock,
  getTimerStatus,
  normalizeTimer,
  pauseTimer,
  readFocusPrefs,
  readStoredTimer,
  reconcileRestoredTimer,
  resumeTimer,
  suggestFocusMinutes,
  totalMsFromParts,
  writeFocusPrefs,
  writeStoredTimer,
} from './focusTimer.js'

test('timer counts down from a wall-clock end timestamp', () => {
  const start = 1_700_000_000_000
  const timer = createRunningTimer({ minutes: 25, energy: 'medium', now: start })
  assert.equal(timer.endAt, start + 25 * 60 * 1000)
  assert.equal(computeRemainingMs(timer, start), 25 * 60 * 1000)
  assert.equal(formatClock(computeRemainingMs(timer, start)), '25:00')
  assert.equal(formatClock(computeRemainingMs(timer, start + 60_100)), '24:00')
})

test('formatClock rounds up partial seconds and clamps at zero', () => {
  assert.equal(formatClock(25 * 60 * 1000), '25:00')
  assert.equal(formatClock(61_001), '01:02')
  assert.equal(formatClock(999), '00:01')
  assert.equal(formatClock(0), '00:00')
  assert.equal(formatClock(-5000), '00:00')
})

test('pause stores remaining time and resume re-anchors the end timestamp', () => {
  const start = 1_700_000_000_000
  const timer = createRunningTimer({ minutes: 10, now: start })
  const paused = pauseTimer(timer, start + 3 * 60 * 1000)
  assert.equal(paused.status, 'paused')
  assert.equal(paused.remainingMs, 7 * 60 * 1000)
  assert.equal(paused.endAt, null)
  // Time spent paused does not tick the timer down.
  assert.equal(computeRemainingMs(paused, start + 60 * 60 * 1000), 7 * 60 * 1000)
  const resumed = resumeTimer(paused, start + 60 * 60 * 1000)
  assert.equal(resumed.status, 'running')
  assert.equal(resumed.endAt, start + 67 * 60 * 1000)
  assert.equal(elapsedMs(resumed, start + 63 * 60 * 1000), 6 * 60 * 1000)
})

test('a backgrounded tab catches up from timestamps, not intervals', () => {
  const start = 1_700_000_000_000
  const timer = createRunningTimer({ minutes: 10, now: start })
  const muchLater = start + 45 * 60 * 1000
  assert.equal(computeRemainingMs(timer, muchLater), 0)
  const payload = buildFocusSessionPayload(timer, { natural: true })
  assert.equal(payload.duration_minutes, 10)
  assert.equal(payload.started_at, new Date(start).toISOString())
  assert.equal(payload.ended_at, new Date(start + 10 * 60 * 1000).toISOString())
})

test('early finish records actual focused minutes', () => {
  const start = 1_700_000_000_000
  const timer = createRunningTimer({ minutes: 50, now: start })
  assert.equal(earlyFinishMinutes(timer, start + 4.6 * 60 * 1000), 5)
  const payload = buildFocusSessionPayload(timer, {
    natural: false,
    now: start + 4.6 * 60 * 1000,
  })
  assert.equal(payload.duration_minutes, 5)
  assert.equal(payload.ended_at, new Date(start + 4.6 * 60 * 1000).toISOString())
})

test('timer state and focus preferences survive localStorage round-trips', () => {
  const map = new Map()
  const storage = {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: (key) => map.delete(key),
  }
  const timer = createRunningTimer({ minutes: 25, energy: 'high', now: 1_700_000_000_000 })
  writeStoredTimer(timer, storage)
  const restored = readStoredTimer(storage)
  assert.deepEqual(restored, {
    status: 'running',
    minutes: 25,
    durationMs: 25 * 60 * 1000,
    energy: 'high',
    startedAt: timer.startedAt,
    endAt: timer.endAt,
    remainingMs: 25 * 60 * 1000,
    addedMs: 0,
  })
  assert.equal(normalizeTimer({ status: 'running', minutes: 25, startedAt: 1, endAt: null }), null)
  assert.equal(normalizeTimer({ status: 'paused', minutes: 25, startedAt: 1, remainingMs: 0 }), null)
  writeStoredTimer(null, storage)
  assert.equal(readStoredTimer(storage), null)

  writeFocusPrefs({ energy: 'low', minutes: 50 }, storage)
  assert.deepEqual(readFocusPrefs(storage), { energy: 'low', minutes: 50, lastTotalMs: 50 * 60 * 1000 })
  // Legacy/invalid values clamp to safe defaults.
  writeFocusPrefs({ energy: 'high', minutes: 9999 }, storage)
  assert.deepEqual(readFocusPrefs(storage), { energy: 'high', minutes: 25, lastTotalMs: 25 * 60 * 1000 })
})

test('energy picks a matching focus length', () => {
  assert.equal(suggestFocusMinutes({ energy: 'low' }), 10)
  assert.equal(suggestFocusMinutes({ energy: 'medium' }), 25)
  assert.equal(suggestFocusMinutes({ energy: 'high' }), 50)
})

test('formatClock supports hh:mm:ss for hour-long sessions', () => {
  assert.equal(formatClock(60 * 1000), '01:00')
  assert.equal(formatClock(59 * 60 * 1000 + 59 * 1000), '59:59')
  assert.equal(formatClock(60 * 60 * 1000), '01:00:00')
  assert.equal(formatClock(4 * 60 * 60 * 1000), '04:00:00')
  assert.equal(formatClock(90 * 60 * 1000 + 5 * 1000), '01:30:05')
})

test('duration limits clamp to 1 minute minimum and 4 hours maximum', () => {
  assert.equal(clampTotalMs(59_000), null)
  assert.equal(clampTotalMs(60_000), 60_000)
  assert.equal(clampTotalMs(4 * 60 * 60 * 1000), 4 * 60 * 60 * 1000)
  assert.equal(clampTotalMs(4 * 60 * 60 * 1000 + 1_000), null)
  assert.equal(totalMsFromParts({ hours: 0, minutes: 1, seconds: 0 }), 60_000)
  assert.equal(totalMsFromParts({ hours: 4, minutes: 0, seconds: 0 }), 14_400_000)
  assert.equal(totalMsFromParts({ hours: 4, minutes: 1, seconds: 0 }), null)
})

test('saved duration rounds to whole minutes with minimum 1', () => {
  const start = 1_700_000_000_000
  const shortSession = createRunningTimer({ totalMs: 90_000, now: start }) // 1:30
  assert.equal(buildFocusSessionPayload(shortSession, { natural: true }).duration_minutes, 2)

  const oneMinute = createRunningTimer({ totalMs: 60_000, now: start })
  assert.equal(buildFocusSessionPayload(oneMinute, { natural: true }).duration_minutes, 1)

  const early = createRunningTimer({ minutes: 25, now: start })
  assert.equal(
    buildFocusSessionPayload(early, { natural: false, now: start + 30_000 }).duration_minutes,
    1,
  )
  assert.equal(
    buildFocusSessionPayload(early, { natural: false, now: start + 90_000 }).duration_minutes,
    2,
  )
})

test('add five minutes extends running and paused timers but caps at 4 hours', () => {
  const start = 1_700_000_000_000
  const running = createRunningTimer({ minutes: 25, now: start })
  const added = addTimeToTimer(running, 5 * 60 * 1000, start + 60_000)
  assert.equal(added.durationMs, 30 * 60 * 1000)
  assert.equal(added.endAt, start + 30 * 60 * 1000)
  assert.equal(computeRemainingMs(added, start + 60_000), 29 * 60 * 1000)

  const paused = pauseTimer(createRunningTimer({ minutes: 25, now: start }), start + 60_000)
  const pausedAdded = addTimeToTimer(paused, 5 * 60 * 1000, start + 5 * 60 * 1000)
  assert.equal(pausedAdded.status, 'paused')
  assert.equal(pausedAdded.remainingMs, 29 * 60 * 1000)
  assert.equal(pausedAdded.durationMs, 30 * 60 * 1000)

  const nearMax = createRunningTimer({ totalMs: 3 * 60 * 60 * 1000 + 58 * 60 * 1000, now: start })
  const capped = addTimeToTimer(nearMax, 5 * 60 * 1000, start)
  assert.equal(capped.durationMs, 4 * 60 * 60 * 1000)
  assert.equal(canAddTime(capped, 5 * 60 * 1000), false)
})

test('old stored timer shape normalizes with durationMs and addedMs', () => {
  const normalized = normalizeTimer({
    status: 'running',
    minutes: 25,
    energy: 'medium',
    startedAt: 1000,
    endAt: 1000 + 25 * 60 * 1000,
  })
  assert.deepEqual(normalized, {
    status: 'running',
    minutes: 25,
    durationMs: 25 * 60 * 1000,
    energy: 'medium',
    startedAt: 1000,
    endAt: 1000 + 25 * 60 * 1000,
    remainingMs: 25 * 60 * 1000,
    addedMs: 0,
  })
})

test('expired running timer is detected by remaining time', () => {
  const start = 1_700_000_000_000
  const timer = createRunningTimer({ totalMs: 90_000, now: start })
  assert.equal(computeRemainingMs(timer, start + 89_000), 1_000)
  assert.equal(computeRemainingMs(timer, start + 90_000), 0)
  assert.equal(computeRemainingMs(timer, start + 120_000), 0)
})

test('restoration reconciles running, paused, and expired sessions from one store', () => {
  const map = new Map()
  const storage = {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: (key) => map.delete(key),
  }
  const start = 1_700_000_000_000
  const running = createRunningTimer({ minutes: 25, energy: 'medium', now: start })
  writeStoredTimer(running, storage)
  assert.deepEqual(reconcileRestoredTimer(storage, start + 60_000), {
    timer: running,
    expiredTimer: null,
    payload: null,
  })
  assert.equal(getTimerStatus(running, start + 60_000), 'running')

  const paused = pauseTimer(running, start + 5 * 60 * 1000)
  writeStoredTimer(paused, storage)
  assert.deepEqual(reconcileRestoredTimer(storage, start + 3 * 60 * 60 * 1000), {
    timer: paused,
    expiredTimer: null,
    payload: null,
  })
  assert.equal(getTimerStatus(paused, start + 3 * 60 * 60 * 1000), 'paused')
  assert.equal(computeRemainingMs(paused, start + 3 * 60 * 60 * 1000), 20 * 60 * 1000)

  writeStoredTimer(running, storage)
  const restored = reconcileRestoredTimer(storage, start + 30 * 60 * 1000)
  assert.equal(restored.timer, null)
  assert.equal(restored.expiredTimer.endAt, start + 25 * 60 * 1000)
  assert.deepEqual(restored.payload, buildFocusSessionPayload(running, { natural: true }))
  assert.equal(readStoredTimer(storage), null)
  assert.equal(getTimerStatus(null, start), 'idle')
})
