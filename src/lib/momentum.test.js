import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildDailyActivity,
  computeMomentum,
  getActiveDates,
  momentumStatusText,
} from './momentum.js'
import { dateKeyInTimeZone, zonedDateTimeToUtc } from './dates.js'

test('timezone boundaries determine the active day', () => {
  const commit = {
    committed_at: '2026-01-01T02:00:00.000Z',
    duration_minutes: 30,
  }
  const la = buildDailyActivity({
    commits: [commit],
    timeZone: 'America/Los_Angeles',
  })
  const tokyo = buildDailyActivity({
    commits: [commit],
    timeZone: 'Asia/Tokyo',
  })

  assert.equal(dateKeyInTimeZone(commit.committed_at, 'America/Los_Angeles'), '2025-12-31')
  assert.equal(dateKeyInTimeZone(commit.committed_at, 'Asia/Tokyo'), '2026-01-01')
  assert.deepEqual(getActiveDates(la), ['2025-12-31'])
  assert.deepEqual(getActiveDates(tokyo), ['2026-01-01'])
})

test('active days require at least one commit (focus time does not count)', () => {
  const byDate = buildDailyActivity({
    commits: [{ committed_at: '2026-03-02T15:00:00.000Z' }],
    focusSessions: [
      {
        started_at: '2026-03-03T09:00:00.000Z',
        ended_at: '2026-03-03T09:09:00.000Z',
        duration_minutes: 9,
      },
      {
        started_at: '2026-03-04T09:00:00.000Z',
        ended_at: '2026-03-04T09:10:00.000Z',
        duration_minutes: 10,
      },
    ],
    timeZone: 'UTC',
  })

  assert.deepEqual(getActiveDates(byDate).sort(), ['2026-03-02'])
  assert.equal(byDate['2026-03-04'].focusMinutes, 10)
  assert.equal(byDate['2026-03-04'].active, false)
})

test('heat combines manual commits with GitHub contributions', () => {
  const byDate = buildDailyActivity({
    commits: [{ committed_at: '2026-03-02T15:00:00.000Z' }],
    githubActivity: [{ date: '2026-03-02', contribution_count: 3 }],
    timeZone: 'UTC',
  })

  assert.equal(byDate['2026-03-02'].commits, 1)
  assert.equal(byDate['2026-03-02'].github, 3)
  assert.equal(byDate['2026-03-02'].heat, 4)
})

test('missed past days consume freezes and pause when they run out', () => {
  const twoMissed = computeMomentum({
    activeDates: ['2026-03-01'],
    today: '2026-03-04',
  })
  assert.equal(twoMissed.freezesUsed, 2)
  assert.equal(twoMissed.freezesRemaining, 0)
  assert.equal(twoMissed.paused, false)
  assert.equal(twoMissed.frozenDates.length, 2)
  assert.equal(momentumStatusText(twoMissed), 'Momentum active · 0 freezes left')

  const threeMissed = computeMomentum({
    activeDates: ['2026-03-01'],
    today: '2026-03-05',
  })
  assert.equal(threeMissed.freezesRemaining, 0)
  assert.equal(threeMissed.paused, true)
  assert.equal(threeMissed.currentRunDays, 0)
  assert.equal(threeMissed.activeDays, 1)
  assert.equal(
    momentumStatusText(threeMissed),
    'Momentum paused — your history is safe.',
  )
})

test('today is never penalized while it is still in progress', () => {
  const result = computeMomentum({
    activeDates: ['2026-03-01'],
    today: '2026-03-05',
  })
  assert.equal(result.frozenDates.includes('2026-03-05'), false)
  assert.equal(result.paused, true)

  const yesterdayOnly = computeMomentum({
    activeDates: ['2026-03-01'],
    today: '2026-03-04',
  })
  assert.equal(yesterdayOnly.paused, false)
})

test('seven consecutive active days earn a freeze, capped at three', () => {
  const sevenDays = [
    '2026-03-01',
    '2026-03-02',
    '2026-03-03',
    '2026-03-04',
    '2026-03-05',
    '2026-03-06',
    '2026-03-07',
  ]
  const earned = computeMomentum({
    activeDates: sevenDays,
    today: '2026-03-07',
  })
  assert.equal(earned.freezesRemaining, 3)
  assert.equal(earned.freezesEarned, 1)
  assert.equal(earned.freezesUsed, 0)
  assert.equal(earned.currentRunDays, 7)
  assert.equal(earned.bestRunDays, 7)

  const fourteenDays = Array.from({ length: 14 }, (_, index) => {
    const day = String(index + 1).padStart(2, '0')
    return `2026-03-${day}`
  })
  const capped = computeMomentum({
    activeDates: fourteenDays,
    today: '2026-03-14',
  })
  assert.equal(capped.freezesRemaining, 3)
  assert.equal(capped.freezesEarned, 1)
})

test('a returning user restarts momentum after a pause', () => {
  const result = computeMomentum({
    activeDates: ['2026-03-01', '2026-03-05'],
    today: '2026-03-05',
  })
  assert.equal(result.paused, false)
  assert.equal(result.currentRunDays, 1)
  assert.equal(result.activeDays, 2)
  assert.equal(result.bestRunDays, 3)
  assert.equal(result.freezesUsed, 2)
})

test('zonedDateTimeToUtc maps local midnight correctly', () => {
  const instant = zonedDateTimeToUtc('2026-03-04', 'America/New_York', 0, 0)
  assert.equal(instant.toISOString(), '2026-03-04T05:00:00.000Z')
  assert.equal(dateKeyInTimeZone(instant, 'America/New_York'), '2026-03-04')
})
