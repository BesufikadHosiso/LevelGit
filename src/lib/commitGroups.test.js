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

test('activity levels use absolute minute buckets', async () => {
  const { activityLevel } = await import('./commitGroups.js')
  assert.equal(activityLevel(0, 0), 0)
  assert.equal(activityLevel(1, 0), 1)
  assert.equal(activityLevel(1, 20), 2)
  assert.equal(activityLevel(2, 40), 3)
  assert.equal(activityLevel(3, 200), 4)
})

test('activity days end on Saturday and flag today and future days', () => {
  const days = buildActivityDays([], 'UTC', '2026-12-30', 28)
  assert.equal(days.length, 28)
  assert.equal(days[0].weekday, 0)
  assert.equal(new Date(`${days[0].key}T12:00:00Z`).getUTCDay(), 0)
  assert.equal(days.at(-1).key, '2027-01-02')
  assert.equal(days.filter((day) => day.isToday).length, 1)
  assert.ok(days.filter((day) => day.isFuture).every((day) => day.level === 0))
})

test('month labels sit on the column containing the 1st and never collide or clip', async () => {
  const { buildMonthLabels, chunkWeeks } = await import('./commitGroups.js')
  const weeks = chunkWeeks(buildActivityDays([], 'UTC', '2026-12-30', 16 * 7))
  const labels = buildMonthLabels(weeks, { locale: 'en-US' })
  for (const label of labels) {
    const week = weeks[label.index]
    assert.ok(label.index === 0 || week.some((day) => day.key.endsWith('-01')))
    assert.ok(weeks.length - label.index >= 2)
  }
  for (let index = 1; index < labels.length; index += 1) {
    assert.ok(labels[index].index - labels[index - 1].index >= 3)
  }
  assert.ok(labels.some((label) => label.label === 'Dec'))
})
