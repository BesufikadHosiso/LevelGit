/** Pure path/step helpers shared by list, detail, and mutations. */

export function stepIds(steps) {
  return (steps ?? []).map((step) => step.id)
}

/** Move an item in an array without mutating either array. */
export function moveItem(list, fromIndex, toIndex) {
  const next = [...list]
  if (fromIndex < 0 || fromIndex >= next.length) return next
  const target = Math.max(0, Math.min(toIndex, next.length - 1))
  const [item] = next.splice(fromIndex, 1)
  next.splice(target, 0, item)
  return next
}

/** Move a step to a zero-based target index; returns the new ordered id list. */
export function moveStepIds(steps, stepId, toIndex) {
  const ids = stepIds(steps)
  const from = ids.indexOf(stepId)
  if (from === -1) return ids
  return moveItem(ids, from, toIndex)
}

/** Desired id order after inserting a new step at a zero-based index. */
export function insertStepIds(steps, newStepId, insertIndex) {
  const ids = stepIds(steps)
  const target = Math.max(0, Math.min(insertIndex, ids.length))
  return [...ids.slice(0, target), newStepId, ...ids.slice(target)]
}

/** Ids remaining after a delete (positions are intentionally left with gaps). */
export function removeStepIds(steps, stepId) {
  return stepIds(steps).filter((id) => id !== stepId)
}

/** Next append position when inserting before renumbering. */
export function nextAppendPosition(steps) {
  return (steps ?? []).reduce((max, step) => Math.max(max, step.position ?? 0), -1) + 1
}

/** Path status derived from its current steps; archived paths stay archived. */
export function resolvePathStatus(status, steps) {
  if (status === 'archived') return 'archived'
  if (!steps || steps.length === 0) return 'active'
  return steps.every((step) => Boolean(step.done)) ? 'completed' : 'active'
}

export function pathProgress(steps) {
  const total = steps?.length ?? 0
  const doneCount = (steps ?? []).filter((step) => Boolean(step.done)).length
  return {
    doneCount,
    total,
    percent: total ? Math.round((doneCount / total) * 100) : 0,
    isComplete: total > 0 && doneCount === total,
  }
}

export function nextIncompleteStep(steps) {
  return (steps ?? []).find((step) => !step.done) ?? null
}

/** Real 1-based position in the ordered list (independent of stored gaps). */
export function displayStepNumber(index) {
  return index + 1
}

export function clampPosition(value, min, max) {
  const number = Number(value)
  if (!Number.isFinite(number)) return min
  return Math.max(min, Math.min(Math.trunc(number), max))
}

export function isValidHttpsUrl(value) {
  const url = String(value ?? '').trim()
  if (!url) return true
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'https:' && parsed.hostname.includes('.')
  } catch {
    return false
  }
}

/** Field-level validation used by StepFormSheet (inline beside each field). */
export function validateStepFields({ title = '', resource_url = '', notes = '' } = {}) {
  const errors = {}
  const trimmedTitle = title.trim()
  if (!trimmedTitle) errors.title = 'Give the step a title.'
  else if (trimmedTitle.length > 160) errors.title = 'Keep the step title under 160 characters.'
  if (notes.trim().length > 1000) errors.notes = 'Keep notes under 1,000 characters.'
  if (!isValidHttpsUrl(resource_url)) {
    errors.resource_url = 'Use a full https:// link for the resource.'
  }
  return errors
}
