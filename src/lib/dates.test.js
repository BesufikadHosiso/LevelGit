import test from 'node:test'
import assert from 'node:assert/strict'
import {
  addDaysToKey,
  dateKeyInTimeZone,
  diffDateKeys,
  formatCount,
  formatDuration,
  formatWeekRangeLabel,
  isDateKey,
  minBackdateKey,
  todayKeyInTimeZone,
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

test('formatWeekRangeLabel matches the week shown, including cross-month and cross-year weeks', () => {
  assert.equal(formatWeekRangeLabel('2026-12-21', '2026-12-27'), 'Dec 2026')
  assert.equal(formatWeekRangeLabel('2026-12-28', '2027-01-03'), 'Dec 2026 – Jan 2027')
  assert.equal(formatWeekRangeLabel('2026-01-26', '2026-02-01'), 'Jan – Feb 2026')
  assert.equal(formatWeekRangeLabel('', ''), '')
})

test('todayKeyInTimeZone uses the given timezone for today', () => {
  const instant = new Date('2026-12-30T02:00:00Z')
  assert.equal(todayKeyInTimeZone('UTC', instant), '2026-12-30')
  assert.equal(todayKeyInTimeZone('America/Los_Angeles', instant), '2026-12-29')
  assert.equal(todayKeyInTimeZone('Asia/Tokyo', instant), '2026-12-30')
})
