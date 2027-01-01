import test from 'node:test'
import assert from 'node:assert/strict'
import { isWrappedPeriod, pickBestDay, summarizeWrapped, wrappedStartKey } from './wrapped.js'

test('wrapped period helpers are stable', () => {
  assert.equal(isWrappedPeriod('week'), true)
  assert.equal(isWrappedPeriod('month'), true)
  assert.equal(isWrappedPeriod('year'), false)
  assert.equal(wrappedStartKey('2026-12-21', 'week'), '2026-12-15')
  assert.equal(wrappedStartKey('2026-12-21', 'month'), '2026-11-22')
})

test('summarizeWrapped aggregates commits, time, and top skill', () => {
  const summary = summarizeWrapped({
    profile: { timezone: 'UTC', momentum_started_on: '2026-12-01' },
    commits: [
      { committed_at: '2026-12-21T10:00:00Z', duration_minutes: 30, evidence_url: null, title: 'A', skills: [{ id: 'ts', name: 'TypeScript' }] },
      { committed_at: '2026-12-20T10:00:00Z', duration_minutes: 20, evidence_url: 'https://x.dev', title: 'B', skills: [{ id: 'react', name: 'React' }, { id: 'ts', name: 'TypeScript' }] },
      { committed_at: '2026-10-01T10:00:00Z', duration_minutes: 99, evidence_url: null, title: 'old' },
    ],
    focusSessions: [
      { started_at: '2026-12-21T09:00:00Z', ended_at: '2026-12-21T09:25:00Z', duration_minutes: 25 },
    ],
    githubActivity: [{ date: '2026-12-19', contribution_count: 3 }],
    period: 'week',
    todayKey: '2026-12-21',
    timeZone: 'UTC',
    includeFocus: true,
  })

  assert.equal(summary.commitCount, 2)
  assert.equal(summary.focusMinutes, 25)
  assert.equal(summary.timeLabel, 'Focus time')
  assert.equal(summary.topSkills[0].name, 'TypeScript')
  assert.equal(summary.topSkills[0].commitCount, 2)
  assert.equal(summary.topSkills[1].name, 'React')
  assert.equal(summary.activeDays >= 2, true)
  assert.equal(summary.startKey, '2026-12-15')
  assert.equal(summary.bestDay.dateKey, '2026-12-21')
})

test('pickBestDay ranks by total minutes without double-counting linked sessions', () => {
  const best = pickBestDay({
    startKey: '2026-12-15',
    endKey: '2026-12-21',
    timeZone: 'UTC',
    commits: [
      { id: 'c1', committed_at: '2026-12-20T10:00:00Z', duration_minutes: 30, focus_session_id: 's1' },
      { id: 'c2', committed_at: '2026-12-21T10:00:00Z', duration_minutes: 20 },
      { id: 'c3', committed_at: '2026-12-21T12:00:00Z', duration_minutes: 10 },
    ],
    focusSessions: [
      { id: 's1', started_at: '2026-12-20T09:00:00Z', ended_at: '2026-12-20T09:30:00Z', duration_minutes: 30 },
      { id: 's2', started_at: '2026-12-20T11:00:00Z', ended_at: '2026-12-20T11:20:00Z', duration_minutes: 20 },
      { id: 's3', started_at: '2026-12-21T09:00:00Z', ended_at: '2026-12-21T09:15:00Z', duration_minutes: 15 },
    ],
  })
  // 2026-12-20: commit 30 (linked to s1, not double-counted) + unlinked focus 20 = 50.
  // 2026-12-21: commits 30 + unlinked focus 15 = 45.
  assert.equal(best.dateKey, '2026-12-20')
  assert.equal(best.totalMinutes, 50)
  assert.equal(best.commitCount, 1)
})

test('pickBestDay breaks ties by commit count then latest date', () => {
  const best = pickBestDay({
    startKey: '2026-12-15',
    endKey: '2026-12-21',
    timeZone: 'UTC',
    commits: [
      { committed_at: '2026-12-19T10:00:00Z', duration_minutes: 30 },
      { committed_at: '2026-12-20T10:00:00Z', duration_minutes: 15 },
      { committed_at: '2026-12-20T11:00:00Z', duration_minutes: 15 },
    ],
    focusSessions: [],
  })
  // same minutes (30), 2026-12-20 has 2 commits vs 1
  assert.equal(best.dateKey, '2026-12-20')
  assert.equal(best.commitCount, 2)
})

test('pickBestDay returns null when there is no activity', () => {
  assert.equal(pickBestDay({ startKey: '2026-12-15', endKey: '2026-12-21', commits: [], focusSessions: [] }), null)
})

test('summarizeWrapped handles focus-only periods and empty skills', () => {
  const summary = summarizeWrapped({
    profile: { timezone: 'UTC' },
    commits: [],
    focusSessions: [
      { id: 's1', started_at: '2026-12-20T09:00:00Z', ended_at: '2026-12-20T10:00:00Z', duration_minutes: 60 },
    ],
    githubActivity: [],
    skillLevels: [],
    period: 'week',
    todayKey: '2026-12-21',
    timeZone: 'UTC',
    includeFocus: true,
  })

  assert.equal(summary.commitCount, 0)
  assert.equal(summary.focusMinutes, 60)
  assert.equal(summary.topSkills.length, 0)
  assert.equal(summary.bestDay.dateKey, '2026-12-20')
  assert.equal(summary.bestDay.commitCount, 0)
  assert.equal(summary.bestDay.totalMinutes, 60)
})

test('summarizeWrapped keeps top skill names and large totals intact', () => {
  const summary = summarizeWrapped({
    profile: { timezone: 'UTC' },
    commits: [
      { committed_at: '2026-12-21T10:00:00Z', duration_minutes: 120000, title: 'Big', evidence_url: null },
    ],
    focusSessions: [],
    githubActivity: [],
    skillLevels: [
      { name: 'TypeScript system design and architecture', xp: 999999, level: 99, commit_count: 1200 },
    ],
    period: 'week',
    todayKey: '2026-12-21',
    timeZone: 'UTC',
    includeFocus: true,
  })

  assert.equal(summary.topSkills[0].name, 'TypeScript system design and architecture')
  assert.equal(summary.topSkills[0].commitCount, 1200)
  assert.equal(summary.commitCount, 1)
})
