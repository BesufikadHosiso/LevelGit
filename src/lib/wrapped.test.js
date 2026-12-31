import test from 'node:test'
import assert from 'node:assert/strict'
import { isWrappedPeriod, summarizeWrapped, wrappedStartKey } from './wrapped.js'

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
    skillLevels: [
      { name: 'TypeScript', xp: 120, level: 3, commit_count: 2 },
      { name: 'React', xp: 400, level: 5, commit_count: 6 },
    ],
    period: 'week',
    todayKey: '2026-12-21',
    timeZone: 'UTC',
    includeFocus: true,
  })

  assert.equal(summary.commitCount, 2)
  assert.equal(summary.focusMinutes, 25)
  assert.equal(summary.timeLabel, 'Focus time')
  assert.equal(summary.topSkills[0].name, 'TypeScript')\n  assert.equal(summary.topSkills[0].commitCount, 2)\n  assert.equal(summary.topSkills[1].name, 'React')
  assert.equal(summary.activeDays >= 2, true)
  assert.equal(summary.startKey, '2026-12-15')
})
