import test from 'node:test'
import assert from 'node:assert/strict'
import {
  addDaysToKey,
  dateKeyInTimeZone,
  diffDateKeys,
  formatCount,
  formatDuration,
  isDateKey,
  minBackdateKey,
  zonedDateTimeToUtc,
} from './dates.js'

test('date keys validate and diff correctly', () => {
  assert.equal(isDateKey('2026-12-21'), true)
  assert.equal(isDateKey('2026-2-1'), false)
  assert.equal(diffDateKeys('2026-12-21', '2026-12-18'), 3)
  assert.equal(addDaysToKey('2026-12-01', -1), '2026-11-30')
  assert.equal(minBackdateKey('2026-12-21', 30), '2026-11-21')
})

test('dateKeyInTimeZone respects timezone boundaries', () => {
  const instant = new Date('2026-12-21T00:30:00Z')
  assert.equal(dateKeyInTimeZone(instant, 'UTC'), '2026-12-21')
  assert.equal(dateKeyInTimeZone(instant, 'America/Los_Angeles'), '2026-12-20')
})

test('zonedDateTimeToUtc maps local wall time to UTC', () => {
  const utc = zonedDateTimeToUtc('2026-12-21', 'UTC', 12, 0)
  assert.equal(utc.toISOString(), '2026-12-21T12:00:00.000Z')
})

test('duration and count formatting are human-readable', () => {
  assert.equal(formatDuration(45), '45 min')
  assert.equal(formatDuration(90), '1 hr 30 min')
  assert.equal(formatDuration(120), '2 hr')
  assert.equal(formatDuration(0), '')
  assert.equal(formatCount(12345), new Intl.NumberFormat().format(12345))
})
