import test from 'node:test'
import assert from 'node:assert/strict'
import {
  clampPosition,
  displayStepNumber,
  insertStepIds,
  isValidHttpsUrl,
  moveItem,
  moveStepIds,
  nextAppendPosition,
  nextIncompleteStep,
  pathProgress,
  removeStepIds,
  resolvePathStatus,
  validateStepFields,
} from './stepOrder.js'

const steps = [
  { id: 'a', position: 0, done: true },
  { id: 'b', position: 1, done: true },
  { id: 'c', position: 2, done: false },
  { id: 'd', position: 3, done: false },
]

test('moveItem moves first, last, and middle without mutating input', () => {
  const ids = ['a', 'b', 'c', 'd']
  assert.deepEqual(moveItem(ids, 0, 2), ['b', 'c', 'a', 'd'])
  assert.deepEqual(moveItem(ids, 3, 0), ['d', 'a', 'b', 'c'])
  assert.deepEqual(moveItem(ids, 1, 3), ['a', 'c', 'd', 'b'])
  assert.deepEqual(moveItem(ids, 2, 2), ids)
  assert.deepEqual(ids, ['a', 'b', 'c', 'd'])
  assert.deepEqual(moveItem(ids, -1, 2), ids)
  assert.deepEqual(moveItem(ids, 9, 2), ids)
})

test('moveStepIds clamps target and ignores unknown steps', () => {
  assert.deepEqual(moveStepIds(steps, 'd', 1), ['a', 'd', 'b', 'c'])
  assert.deepEqual(moveStepIds(steps, 'a', 99), ['b', 'c', 'd', 'a'])
  assert.deepEqual(moveStepIds(steps, 'a', -5), ['a', 'b', 'c', 'd'])
  assert.deepEqual(moveStepIds(steps, 'missing', 0), ['a', 'b', 'c', 'd'])
})

test('insertStepIds and nextAppendPosition support inserting between steps', () => {
  assert.deepEqual(insertStepIds(steps, 'new', 0), ['new', 'a', 'b', 'c', 'd'])
  assert.deepEqual(insertStepIds(steps, 'new', 2), ['a', 'b', 'new', 'c', 'd'])
  assert.deepEqual(insertStepIds(steps, 'new', 99), ['a', 'b', 'c', 'd', 'new'])
  assert.equal(nextAppendPosition(steps), 4)
  assert.equal(nextAppendPosition([{ position: 7 }]), 8)
  assert.equal(nextAppendPosition([]), 0)
})

test('removeStepIds and restoring snapshot order handle delete undo', () => {
  const remaining = removeStepIds(steps, 'b')
  assert.deepEqual(remaining, ['a', 'c', 'd'])
  // Delete leaves position gaps untouched; undo restores the full order snapshot.
  assert.deepEqual(insertStepIds(steps.filter((s) => s.id !== 'b'), 'b', 1), ['a', 'b', 'c', 'd'])
})

test('resolvePathStatus stays correct after adding, deleting, or unchecking', () => {
  assert.equal(resolvePathStatus('active', steps), 'active')
  assert.equal(resolvePathStatus('completed', steps), 'active')
  assert.equal(resolvePathStatus('active', steps.map((s) => ({ ...s, done: true }))), 'completed')
  assert.equal(resolvePathStatus('completed', steps.map((s) => ({ ...s, done: true }))), 'completed')
  assert.equal(resolvePathStatus('active', []), 'active')
  assert.equal(resolvePathStatus('completed', []), 'active')
  assert.equal(resolvePathStatus('archived', steps), 'archived')
  assert.equal(resolvePathStatus('archived', []), 'archived')
})

test('progress, next step, and display numbers reflect real order', () => {
  assert.deepEqual(pathProgress(steps), { doneCount: 2, total: 4, percent: 50, isComplete: false })
  assert.deepEqual(pathProgress([]), { doneCount: 0, total: 0, percent: 0, isComplete: false })
  assert.equal(nextIncompleteStep(steps)?.id, 'c')
  assert.equal(nextIncompleteStep(steps.map((s) => ({ ...s, done: true }))), null)
  assert.equal(displayStepNumber(0), 1)
  assert.equal(displayStepNumber(9), 10)
  assert.equal(clampPosition('3', 1, 4), 3)
  assert.equal(clampPosition('99', 1, 4), 4)
  assert.equal(clampPosition('abc', 1, 4), 1)
})

test('https links are required when a resource is supplied', () => {
  assert.equal(isValidHttpsUrl(''), true)
  assert.equal(isValidHttpsUrl('https://developer.mozilla.org/en-US/docs'), true)
  assert.equal(isValidHttpsUrl('http://example.com'), false)
  assert.equal(isValidHttpsUrl('javascript:alert(1)'), false)
  assert.equal(isValidHttpsUrl('not a url'), false)
  assert.deepEqual(validateStepFields({ title: 'Step one' }), {})
  assert.deepEqual(validateStepFields({ title: '', resource_url: 'http://x.dev' }), {
    title: 'Give the step a title.',
    resource_url: 'Use a full https:// link for the resource.',
  })
})
