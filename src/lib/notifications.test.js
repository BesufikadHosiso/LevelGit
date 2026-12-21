import test from 'node:test'
import assert from 'node:assert/strict'
import {
  alertTimerEnd,
  getNotificationPermission,
  playChime,
  primeChime,
  requestNotificationPermission,
  showTimerNotification,
  vibrateTimer,
} from './notifications.js'

test('without browser APIs the notification helpers degrade quietly', async () => {
  assert.equal(getNotificationPermission(), 'unsupported')
  assert.equal(primeChime(), false)
  assert.doesNotThrow(() => playChime())
  assert.doesNotThrow(() => vibrateTimer())
  assert.equal(await requestNotificationPermission(), 'unsupported')
  assert.equal(await showTimerNotification({ title: 'x', body: 'y' }), false)
  await alertTimerEnd({ title: 'x', body: 'y' })
})

test('showTimerNotification uses the Notification constructor when granted', async () => {
  const calls = []
  class FakeNotification {
    static permission = 'granted'
    constructor(title, options) {
      calls.push({ title, options })
    }
  }
  const original = globalThis.Notification
  globalThis.Notification = FakeNotification
  try {
    assert.equal(getNotificationPermission(), 'granted')
    const shown = await showTimerNotification({ title: 'Focus done', body: 'Nice work' })
    assert.equal(shown, true)
    assert.equal(calls.length, 1)
    assert.equal(calls[0].title, 'Focus done')
    assert.equal(calls[0].options.body, 'Nice work')
    assert.equal(calls[0].options.silent, true)
  } finally {
    if (original === undefined) delete globalThis.Notification
    else globalThis.Notification = original
  }
})
