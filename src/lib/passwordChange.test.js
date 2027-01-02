import test from 'node:test'
import assert from 'node:assert/strict'
import { passwordChangeAllowedAt, passwordChangeBlockedUntil } from './passwordChange.js'

test('reads allowed-at values from supported RPC response shapes', () => {
  assert.equal(passwordChangeAllowedAt('2030-01-01T00:00:00.000Z'), '2030-01-01T00:00:00.000Z')
  assert.equal(passwordChangeAllowedAt([{ allowed_at: '2030-01-01T00:00:00.000Z' }]), '2030-01-01T00:00:00.000Z')
  assert.equal(passwordChangeAllowedAt({ password_change_allowed_at: '2030-01-01T00:00:00.000Z' }), '2030-01-01T00:00:00.000Z')
  assert.equal(passwordChangeAllowedAt(null), null)
})

test('blocks changes only while the database-provided time is in the future', () => {
  const now = new Date('2029-12-31T00:00:00.000Z').getTime()
  const future = '2030-01-01T00:00:00.000Z'
  assert.equal(passwordChangeBlockedUntil(future, now)?.toISOString(), future)
  assert.equal(passwordChangeBlockedUntil('2029-12-30T00:00:00.000Z', now), null)
  assert.equal(passwordChangeBlockedUntil(null, now), null)
  assert.equal(passwordChangeBlockedUntil('not-a-date', now), null)
})
