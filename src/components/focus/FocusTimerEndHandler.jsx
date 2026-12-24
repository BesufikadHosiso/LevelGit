import { useCallback, useEffect, useRef } from 'react'
import { buildFocusSessionPayload, getTimerTotalMs, minutesFromMs, readStoredTimer, writeStoredTimer } from '../../lib/focusTimer'
import {
  clearFocusNag,
  isFocusPageVisible,
  notifyTimeUp,
  readFocusCompletion,
  readFocusNag,
  startNagInterval,
  writeFocusCompletion,
  writeFocusNag,
} from '../../lib/focusNotification'

/**
 * Global timer-end notifier. Mounted once in AppShell so it works even when the
 * user is not on the Focus page.
 *
 * When a running timer ends while Focus is NOT visible, this sends a real
 * device/browser notification ("Time is up") and repeats it every minute until
 * the user opens/views the Focus page. No in-app fake notification is created.
 */
const FocusTimerEndHandler = () => {
  const nagRef = useRef(readFocusNag())
  const handledEndKeyRef = useRef(readFocusCompletion()?.key || null)

  useEffect(() => {
    const stop = startNagInterval(() => nagRef.current)
    return stop
  }, [])

  const stopNag = useCallback(() => {
    if (!nagRef.current) return
    nagRef.current = null
    clearFocusNag()
  }, [])

  useEffect(() => {
    const handleHandled = () => stopNag()
    window.addEventListener('focus-completion-handled', handleHandled)
    return () => window.removeEventListener('focus-completion-handled', handleHandled)
  }, [stopNag])

  useEffect(() => {
    const sync = () => {
      // User checked Focus page: stop every-minute reminders.
      if (isFocusPageVisible()) {
        stopNag()
      }

      const timer = readStoredTimer()
      if (!timer || timer.status !== 'running') return
      const endAt = Number(timer.endAt)
      if (!Number.isFinite(endAt) || Date.now() < endAt) return

      // If Focus page is visible, let the Focus page handle the end.
      if (isFocusPageVisible()) return

      const key = `${timer.startedAt}:${endAt}`
      if (handledEndKeyRef.current === key) return
      handledEndKeyRef.current = key

      const payload = buildFocusSessionPayload(timer, { natural: true, now: endAt })
      // Clear expired running timer so it doesn't retrigger.
      writeStoredTimer(null)

      // Store pending completion so Focus page can save/show it when opened.
      const completion = {
        key,
        payload,
        minutes: minutesFromMs(getTimerTotalMs(timer)),
        totalMs: getTimerTotalMs(timer),
        energy: timer.energy || '',
        reason: 'natural',
        saving: false,
        session: null,
        error: '',
        notifiedAt: endAt,
        pendingSave: true,
      }
      writeFocusCompletion(completion)
      window.dispatchEvent(new CustomEvent('focus-completion-updated'))

      // Real device/browser notification.
      void notifyTimeUp({ minutes: completion.minutes })

      // Repeat every minute until the user opens/views Focus.
      const nag = { startedAt: endAt, minutes: completion.minutes, key }
      nagRef.current = nag
      writeFocusNag(nag)
    }

    sync()
    const intervalId = window.setInterval(sync, 1000)
    const onVis = () => sync()
    const onFocus = () => sync()
    window.addEventListener('focus', onFocus)
    document.addEventListener('visibilitychange', onVis)
    return () => {
      window.clearInterval(intervalId)
      window.removeEventListener('focus', onFocus)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [stopNag])

  return null
}

export default FocusTimerEndHandler
