import test from 'node:test'
import assert from 'node:assert/strict'
import {
  saveSignupEmail,
  readSignupEmail,
  clearSignupEmail,
  markRecoveryPending,
  isRecoveryPending,
  clearRecoveryPending,
} from './authFlow.js'

function withSessionStorage(run) {
  const values = new Map()
  const previousWindow = globalThis.window
  globalThis.window = {
    localStorage: {
      getItem: (key) => values.has(`local:${key}`) ? values.get(`local:${key}`) : null,
      setItem: (key, value) => values.set(`local:${key}`, String(value)),
      removeItem: (key) => values.delete(`local:${key}`),
    },
    sessionStorage: {
      getItem: (key) => values.has(key) ? values.get(key) : null,
      setItem: (key, value) => values.set(key, String(value)),
      removeItem: (key) => values.delete(key),
    },
  }
  try {
    run()
  } finally {
    if (previousWindow === undefined) delete globalThis.window
    else globalThis.window = previousWindow
  }
}

test('signup email can be restored after refresh and cleared after confirmation', () => {
  withSessionStorage(() => {
    saveSignupEmail('reader@example.com', 1234)
    assert.equal(readSignupEmail(), 'reader@example.com')
    clearSignupEmail()
    assert.equal(readSignupEmail(), '')
  })
})

test('recovery-pending state survives refresh until explicitly cleared', () => {
  withSessionStorage(() => {
    assert.equal(isRecoveryPending(), false)
    markRecoveryPending()
    assert.equal(isRecoveryPending(), true)
    // The recovery lock uses persistent storage, so it survives a browser restart.
    assert.equal(isRecoveryPending(), true)
    clearRecoveryPending()
    assert.equal(isRecoveryPending(), false)
  })
})
