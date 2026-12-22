import { alertTimerEnd, getNotificationPermission, showTimerNotification } from './notifications'

export const FOCUS_NAG_KEY = 'levelgit.focus.nag'
export const FOCUS_COMPLETION_KEY = 'levelgit.focus.pendingCompletion'
const NAG_INTERVAL_MS = 60_000

function getStore() {
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null
  }
}

export function readFocusNag() {
  const store = getStore()
  if (!store) return null
  try {
    const raw = store.getItem(FOCUS_NAG_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || typeof parsed.startedAt !== 'number') return null
    return {
      startedAt: parsed.startedAt,
      minutes: Number(parsed.minutes) || 0,
      key: parsed.key || null,
    }
  } catch {
    return null
  }
}

export function writeFocusNag(value) {
  const store = getStore()
  if (!store) return
  try {
    if (!value) store.removeItem(FOCUS_NAG_KEY)
    else store.setItem(FOCUS_NAG_KEY, JSON.stringify(value))
  } catch {
    // ignore
  }
}

export function clearFocusNag() {
  writeFocusNag(null)
}

export function readFocusCompletion() {
  const store = getStore()
  if (!store) return null
  try {
    const raw = store.getItem(FOCUS_COMPLETION_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function writeFocusCompletion(value) {
  const store = getStore()
  if (!store) return
  try {
    if (!value) store.removeItem(FOCUS_COMPLETION_KEY)
    else store.setItem(FOCUS_COMPLETION_KEY, JSON.stringify(value))
  } catch {
    // ignore
  }
}

export function clearFocusCompletion() {
  writeFocusCompletion(null)
}

export function isFocusPageVisible() {
  if (typeof window === 'undefined') return false
  return window.location.pathname === '/focus' && document.visibilityState === 'visible'
}

export function notifyTimeUp({ minutes }) {
  const body = minutes
    ? `${minutes} minutes are done. Tap to open Focus and log your commit.`
    : 'Tap to open Focus and log your commit.'
  return alertTimerEnd({
    title: 'Time is up',
    body,
    tag: 'levelgit-focus-time-up',
    renotify: true,
    requireInteraction: true,
    data: { url: '/focus', type: 'focus-time-up' },
  })
}

export function notifyTimeUpReminder({ minutes }) {
  const body = minutes
    ? `${minutes}-minute focus is done. Open Focus to wrap it up.`
    : 'Open Focus to wrap it up.'
  return showTimerNotification({
    title: 'Time is up',
    body,
    tag: 'levelgit-focus-time-up',
    renotify: true,
    requireInteraction: true,
    data: { url: '/focus', type: 'focus-time-up-reminder' },
  })
}

export function canNotify() {
  return getNotificationPermission() === 'granted'
}

export function startNagInterval(getState) {
  if (typeof window === 'undefined') return () => {}
  const id = window.setInterval(() => {
    const nag = getState()
    if (!nag) return
    // Only nag when the user has not checked the Focus page.
    if (isFocusPageVisible()) return
    if (!canNotify()) return
    void notifyTimeUpReminder({ minutes: nag.minutes })
  }, NAG_INTERVAL_MS)
  return () => window.clearInterval(id)
}
