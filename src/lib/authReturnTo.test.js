import test from 'node:test'
import assert from 'node:assert/strict'
import {
  clearAuthReturnTo,
  consumeAuthReturnTo,
  safeAuthReturnTo,
  saveAuthReturnTo,
} from './authReturnTo.js'

function createStorage() {
  const values = new Map()
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: (key) => values.delete(key),
  }
}

test('accepts safe same-origin app destinations', () => {
  assert.equal(safeAuthReturnTo('/commits?selected=abc'), '/commits?selected=abc')
  assert.equal(safeAuthReturnTo('/settings'), '/settings')
})

test('rejects external and authentication destinations', () => {
  assert.equal(safeAuthReturnTo('https://example.com'), null)
  assert.equal(safeAuthReturnTo('//example.com'), null)
  assert.equal(safeAuthReturnTo('/login'), null)
  assert.equal(safeAuthReturnTo('/login?next=/today'), null)
  assert.equal(safeAuthReturnTo('/auth/callback?code=abc'), null)
})

test('stores and consumes a destination once', () => {
  const storage = createStorage()
  saveAuthReturnTo('/commits?selected=abc', storage)
  assert.equal(consumeAuthReturnTo(storage), '/commits?selected=abc')
  assert.equal(consumeAuthReturnTo(storage), null)
})

test('clear removes a pending destination', () => {
  const storage = createStorage()
  saveAuthReturnTo('/settings', storage)
  clearAuthReturnTo(storage)
  assert.equal(consumeAuthReturnTo(storage), null)
})
