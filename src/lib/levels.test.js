import test from 'node:test'
import assert from 'node:assert/strict'
import { commitXp, levelProgress, sumCommitXp } from './levels.js'

test('commit XP follows the documented formula and evidence bonus', () => {
  assert.equal(commitXp({ duration_minutes: 0 }), 25)
  assert.equal(commitXp({ duration_minutes: 25 }), 31)
  assert.equal(commitXp({ duration_minutes: 200 }), 55)
  assert.equal(
    commitXp({ duration_minutes: 25, evidence_url: 'https://example.com/proof' }),
    41,
  )
})

test('skill levels map XP to thresholds', () => {
  assert.equal(levelProgress(0).level, 1)
  assert.equal(levelProgress(59).level, 1)
  assert.equal(levelProgress(60).level, 2)
  assert.equal(levelProgress(150).level, 3)
  assert.equal(levelProgress(6500).level, 10)
  assert.equal(levelProgress(6500).isMaxLevel, true)
  assert.equal(levelProgress(105).progress, 0.5)
})

test('sumCommitXp aggregates commits', () => {
  assert.equal(
    sumCommitXp([{ duration_minutes: 20 }, { duration_minutes: 40, evidence_url: 'https://x.dev' }]),
    30 + 45,
  )
})
