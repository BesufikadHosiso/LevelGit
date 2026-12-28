import { useCallback, useEffect, useRef, useState } from 'react'
import {
  FOCUS_STORAGE_KEY,
  addTimeToTimer,
  buildFocusSessionPayload,
  canAddTime,
  computeRemainingMs,
  createRunningTimer,
  elapsedMs,
  getTimerStatus,
  normalizeTimer,
  pauseTimer,
  readStoredTimer,
  resumeTimer,
  writeStoredTimer,
} from '../../lib/focusTimer'
import { readFocusCompletion } from '../../lib/focusNotification'

/**
 * Wall-clock focus timer. The countdown is derived from absolute timestamps,
 * so switching tabs, minimising the window, background throttling, or
 * reloading never changes how much time has actually passed. One provider owns
 * this hook; intervals and events only trigger UI reconciliation.
 */
export function useBackgroundTimer({ onComplete } = {}) {
  const [timer, setTimer] = useState(() => readStoredTimer())
  const [now, setNow] = useState(() => Date.now())
  const timerRef = useRef(timer)
  const completedRef = useRef(null)
  const onCompleteRef = useRef(onComplete)

  useEffect(() => {
    timerRef.current = timer
  }, [timer])

  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  useEffect(() => {
    writeStoredTimer(timer)
  }, [timer])

  const handleNaturalEnd = useCallback((current) => {
    if (!current) return
    const key = `${current.startedAt}:${current.endAt}`
    if (completedRef.current === key) return
    completedRef.current = key
    // A previously completed session must never be saved twice.
    if (readFocusCompletion()?.key === key) {
      setTimer(null)
      return
    }
    onCompleteRef.current?.(
      buildFocusSessionPayload(current, { natural: true, now: current.endAt }),
      current,
      'natural',
    )
    setTimer(null)
  }, [])

  const sync = useCallback(({ checkStorage = false } = {}) => {
    const currentNow = Date.now()
    setNow(currentNow)
    if (checkStorage) {
      // Trust the shared store when returning to the tab: another tab may have
      // started, paused, finished, or discarded the session while we were away.
      const stored = readStoredTimer()
      if (JSON.stringify(stored) !== JSON.stringify(timerRef.current)) {
        completedRef.current = null
        timerRef.current = stored
        setTimer(stored)
      }
    }
    const current = timerRef.current
    const status = getTimerStatus(current, currentNow)
    if (status === 'expired') {
      handleNaturalEnd(current)
    } else if (status === 'idle' && current) {
      timerRef.current = null
      setTimer(null)
    }
  }, [handleNaturalEnd])

  useEffect(() => {
    // Reconcile on mount (covers reloads and return after inactivity) without
    // triggering a synchronous cascading render.
    const mountId = window.setTimeout(() => sync({ checkStorage: true }), 0)
    const onStorage = (event) => {
      if (event.key !== FOCUS_STORAGE_KEY) return
      let next
      try {
        next = event.newValue ? normalizeTimer(JSON.parse(event.newValue)) : null
      } catch {
        next = null
      }
      completedRef.current = null
      timerRef.current = next
      setNow(Date.now())
      setTimer(next)
    }
    window.addEventListener('storage', onStorage)
    return () => {
      window.clearTimeout(mountId)
      window.removeEventListener('storage', onStorage)
    }
  }, [sync])

  useEffect(() => {
    if (timer?.status !== 'running') return undefined

    const initialId = window.setTimeout(sync, 0)
    const intervalId = window.setInterval(sync, 1000)
    const finishId = window.setTimeout(sync, Math.max(0, timer.endAt - Date.now()))
    const onVisibility = () => {
      if (document.visibilityState === 'visible') sync({ checkStorage: true })
    }
    const onFocus = () => sync({ checkStorage: true })

    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('focus', onFocus)
    window.addEventListener('pageshow', onFocus)

    return () => {
      window.clearTimeout(initialId)
      window.clearInterval(intervalId)
      window.clearTimeout(finishId)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('focus', onFocus)
      window.removeEventListener('pageshow', onFocus)
    }
  }, [timer?.status, timer?.endAt, sync])

  const remainingMs = computeRemainingMs(timer, now)
  const status = getTimerStatus(timer, now)

  const start = useCallback(({ minutes, totalMs, energy }) => {
    // Only one active session may exist at a time.
    if (timerRef.current) return null
    completedRef.current = null
    const next = createRunningTimer({ minutes, totalMs, energy })
    timerRef.current = next
    setNow(Date.now())
    setTimer(next)
    return next
  }, [])

  const pause = useCallback(() => {
    const current = timerRef.current
    if (!current) return
    const next = pauseTimer(current, Date.now())
    timerRef.current = next
    setNow(Date.now())
    setTimer(next)
  }, [])

  const resume = useCallback(() => {
    const current = timerRef.current
    if (!current) return
    const next = resumeTimer(current, Date.now())
    timerRef.current = next
    setNow(Date.now())
    setTimer(next)
  }, [])

  const addFiveMinutes = useCallback(() => {
    const current = timerRef.current
    if (!current) return
    const nowMs = Date.now()
    const next = addTimeToTimer(current, 5 * 60 * 1000, nowMs)
    if (next !== current) {
      timerRef.current = next
      setNow(nowMs)
      setTimer(next)
    }
  }, [])

  const finishEarly = useCallback(() => {
    const current = timerRef.current
    if (!current) return
    const finishedAt = Date.now()
    timerRef.current = null
    setTimer(null)
    onCompleteRef.current?.(
      buildFocusSessionPayload(current, { natural: false, now: finishedAt }),
      current,
      'early',
    )
  }, [])

  const discard = useCallback(() => {
    timerRef.current = null
    setTimer(null)
  }, [])

  return {
    timer,
    status,
    remainingMs,
    totalMs: timer ? Math.max(0, Number(timer.durationMs) || 0) : 0,
    elapsedMs: elapsedMs(timer, now),
    canAddFiveMinutes: canAddTime(timer, 5 * 60 * 1000),
    start,
    pause,
    resume,
    addFiveMinutes,
    finishEarly,
    discard,
    syncFromStorage: sync,
  }
}
