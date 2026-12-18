import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildFocusSessionPayload,
  computeRemainingMs,
  createRunningTimer,
  earlyFinishMinutes,
  elapsedMs,
  formatClock,
  normalizeTimer,
  pauseTimer,
  readFocusPrefs,
  readStoredTimer,
  resumeTimer,
  suggestFocusMinutes,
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
    energy: 'high',
    startedAt: timer.startedAt,
    endAt: timer.endAt,
    remainingMs: 25 * 60 * 1000,
  })
  assert.equal(normalizeTimer({ status: 'running', minutes: 25, startedAt: 1, endAt: null }), null)
  assert.equal(normalizeTimer({ status: 'paused', minutes: 25, startedAt: 1, remainingMs: 0 }), null)
  writeStoredTimer(null, storage)
  assert.equal(readStoredTimer(storage), null)

  writeFocusPrefs({ energy: 'low', minutes: 50 }, storage)
  assert.deepEqual(readFocusPrefs(storage), { energy: 'low', minutes: 50 })
  writeFocusPrefs({ energy: 'high', minutes: 9999 }, storage)
  assert.deepEqual(readFocusPrefs(storage), { energy: 'high', minutes: 25 })
})

test('energy picks a matching focus length', () => {
  assert.equal(suggestFocusMinutes({ energy: 'low' }), 10)
  assert.equal(suggestFocusMinutes({ energy: 'medium' }), 25)
  assert.equal(suggestFocusMinutes({ energy: 'high' }), 50)
})
