import test from 'node:test'
import assert from 'node:assert/strict'
import {
  REFERRAL_STORAGE_KEY,
  buildReferralUrl,
  captureReferral,
  clearReferral,
  readReferral,
} from './referral.js'

function memoryStorage() {
  const values = new Map()
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: (key) => values.delete(key),
  }
}

test('referral codes are captured from the query string and stored', () => {
  const storage = memoryStorage()
  assert.equal(captureReferral('?ref=Maya_1', storage), 'maya_1')
  assert.equal(readReferral(storage), 'maya_1')
  assert.equal(storage.getItem(REFERRAL_STORAGE_KEY), 'maya_1')
})

test('invalid referral codes are ignored', () => {
  const storage = memoryStorage()
  assert.equal(captureReferral('?ref=x', storage), null)
  assert.equal(captureReferral('?ref=bad-name', storage), null)
  assert.equal(readReferral(storage), null)
})

test('referral codes can be cleared after onboarding', () => {
  const storage = memoryStorage()
  captureReferral('?ref=demo', storage)
  clearReferral(storage)
  assert.equal(readReferral(storage), null)
})

test('referral links use the normalized username', () => {
  assert.equal(
    buildReferralUrl('Maya_1', 'https://levelgit.app/'),
    'https://levelgit.app/?ref=maya_1',
  )
  assert.equal(buildReferralUrl('bad-name', 'https://levelgit.app'), 'https://levelgit.app')
})
