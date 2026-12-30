import test from 'node:test'
import assert from 'node:assert/strict'
import { buildActivityDays, groupCommitsByDay } from './commitGroups.js'

const today = '2026-12-30'
const commits = [
  { id: 'a', committed_at: '2026-12-30T08:00:00.000Z', duration_minutes: 45 },
  { id: 'b', committed_at: '2026-12-30T10:00:00.000Z', duration_minutes: 50 },
  { id: 'c', committed_at: '2026-12-29T10:00:00.000Z', duration_minutes: 30 },
]

test('groups commits by the supplied timezone day and totals duration', () => {
  const groups = groupCommitsByDay(commits, 'UTC', today)
  assert.equal(groups.length, 2)
  assert.equal(groups[0].label, 'Today')
  assert.equal(groups[0].commits.length, 2)
  assert.equal(groups[0].minutes, 95)
  assert.equal(groups[0].durationLabel, '1 hr 35 min')
  assert.equal(groups[1].label, 'Yesterday')
})

test('activity strip includes empty days and assigns a zero level', () => {
  const days = buildActivityDays(commits, 'UTC', today, 7)
  assert.equal(days.length, 7)
  const todayCell = days.find((day) => day.key === today)
  assert.equal(todayCell.count, 2)
  assert.equal(days.length, 7)
  assert.equal(days.at(-1).isFuture, true)
  assert.equal(days[0].level, 0)
})

test('timezone grouping follows local calendar date rather than UTC date', () => {
  const lateUtc = [{ id: 'x', committed_at: '2026-12-29T22:30:00.000Z', duration_minutes: 10 }]
  const groups = groupCommitsByDay(lateUtc, 'Africa/Addis_Ababa', today)
  assert.equal(groups[0].key, today)
  assert.equal(groups[0].label, 'Today')
})
