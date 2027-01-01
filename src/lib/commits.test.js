import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildCommitRow,
  commitMatchesDateRange,
  commitToFormValues,
  createCommitSchema,
  emptyCommitValues,
  normalizeCommit,
} from './commits.js'

test('commit schema validates required fields and bounds', () => {
  const schema = createCommitSchema({ todayKey: '2026-12-21', minDateKey: '2026-11-21' })
  const ok = schema.safeParse({
    title: 'Shipped widget',
    insight: '',
    built: '',
    evidence_url: 'https://example.com/pr/1',
    evidence_label: 'PR',
    duration_minutes: '30',
    energy: 'medium',
    committed_date: '2026-12-21',
    skill_ids: ['11111111-1111-4111-8111-111111111111'],
  })
  assert.equal(ok.success, true)

  const bad = schema.safeParse({
    title: '',
    insight: '',
    built: '',
    evidence_url: 'http://example.com',
    evidence_label: '',
    duration_minutes: '999',
    energy: 'high',
    committed_date: '2025-01-01',
    skill_ids: [],
  })
  assert.equal(bad.success, false)
})

test('commit form mapping and row building preserve edit date behavior', () => {
  const values = commitToFormValues(
    {
      title: 'T',
      insight: 'I',
      built: 'B',
      evidence_url: null,
      evidence_label: null,
      duration_minutes: 25,
      energy: 'low',
      committed_at: '2026-12-20T10:00:00.000Z',
      skills: [{ id: '11111111-1111-4111-8111-111111111111' }],
    },
    'UTC',
    '2026-12-21',
  )
  assert.equal(values.committed_date, '2026-12-20')
  assert.deepEqual(values.skill_ids, ['11111111-1111-4111-8111-111111111111'])

  const row = buildCommitRow(
    { ...values, title: 'Updated', committed_date: '2026-12-20', duration_minutes: '25' },
    { timeZone: 'UTC', todayKey: '2026-12-21', existing: { committed_at: '2026-12-20T10:00:00.000Z' } },
  )
  assert.equal(row.title, 'Updated')
  assert.equal(row.committed_at, '2026-12-20T10:00:00.000Z')
})

test('normalizeCommit and date range filtering work', () => {
  const normalized = normalizeCommit({
    id: 'c1',
    duration_minutes: '15',
    commit_skills: [{ skills: { id: 's1', name: 'React' } }],
  })
  assert.equal(normalized.duration_minutes, 15)
  assert.deepEqual(normalized.skills, [{ id: 's1', name: 'React' }])

  assert.equal(commitMatchesDateRange('2026-12-21T12:00:00Z', 'today', 'UTC', '2026-12-21'), true)
  assert.equal(commitMatchesDateRange('2026-12-10T12:00:00Z', '7d', 'UTC', '2026-12-21'), false)

  const empty = emptyCommitValues('2026-12-21', {
    duration_minutes: 45,
    energy: 'high',
    skill_ids: ['11111111-1111-4111-8111-111111111111'],
  })
  assert.equal(empty.duration_minutes, '45')
  assert.equal(empty.energy, 'high')
  assert.deepEqual(empty.skill_ids, ['11111111-1111-4111-8111-111111111111'])
})
