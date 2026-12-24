import { useCallback, useEffect, useRef, useState } from 'react'
import {
  addTimeToTimer,
  buildFocusSessionPayload,
  canAddTime,
  computeRemainingMs,
  createRunningTimer,
  elapsedMs,
  getTimerTotalMs,
  pauseTimer,
  readStoredTimer,
  resumeTimer,
  writeStoredTimer,
} from '../../lib/focusTimer'

/**
 * Wall-clock focus timer. The countdown is derived from absolute timestamps,
 * so switching tabs, minimising the window, or reloading never changes how
 * much time has actually passed. Visibility/focus events only resync the UI.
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
    const focusVisible =
      typeof window !== 'undefined' &&
      window.location.pathname === '/focus' &&
      document.visibilityState === 'visible'
    // If Focus isn't visible, global handler notifies and stores pending completion.
    if (!focusVisible) return
    completedRef.current = key
    onCompleteRef.current?.(
      buildFocusSessionPayload(current, { natural: true, now: current.endAt }),
      current,
      'natural',
    )
    setTimer(null)
  }, [])

  useEffect(() => {
    if (timer?.status !== 'running') return undefined

    const sync = () => {
      const currentNow = Date.now()
      setNow(currentNow)
      const current = timerRef.current
      if (current?.status === 'running' && Number(current.endAt) <= currentNow) {
        handleNaturalEnd(current)
      }
    }
    sync()
    const intervalId = window.setInterval(sync, 1000)
    const finishId = window.setTimeout(sync, Math.max(0, timer.endAt - Date.now()))
    const onVisibility = () => {
      if (document.visibilityState === 'visible') sync()
    }

    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('focus', sync)
    window.addEventListener('pageshow', sync)

    return () => {
      window.clearInterval(intervalId)
      window.clearTimeout(finishId)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('focus', sync)
      window.removeEventListener('pageshow', sync)
    }
  }, [timer?.status, timer?.endAt, handleNaturalEnd])

  const remainingMs = computeRemainingMs(timer, now)

  const start = useCallback(({ minutes, totalMs, energy }) => {
    completedRef.current = null
    const next = createRunningTimer({ minutes, totalMs, energy })
    setNow(Date.now())
    setTimer(next)
  }, [])

  const pause = useCallback(() => {
    const current = timerRef.current
    if (current) setTimer(pauseTimer(current, Date.now()))
  }, [])

  const resume = useCallback(() => {
    setNow(Date.now())
    const current = timerRef.current
    if (current) setTimer(resumeTimer(current, Date.now()))
  }, [])

  const addFiveMinutes = useCallback(() => {
    const current = timerRef.current
    if (!current) return
    const next = addTimeToTimer(current, 5 * 60 * 1000, Date.now())
    if (next !== current) {
      setNow(Date.now())
      setTimer(next)
    }
  }, [])

  const finishEarly = useCallback(() => {
    const current = timerRef.current
    if (!current) return
    const finishedAt = Date.now()
    setTimer(null)
    onCompleteRef.current?.(
      buildFocusSessionPayload(current, { natural: false, now: finishedAt }),
      current,
      'early',
    )
  }, [])

  const discard = useCallback(() => {
    setTimer(null)
  }, [])

  return {
    timer,
    remainingMs,
    totalMs: getTimerTotalMs(timer),
    elapsedMs: elapsedMs(timer, now),
    canAddFiveMinutes: canAddTime(timer, 5 * 60 * 1000),
    start,
    pause,
    resume,
    addFiveMinutes,
    finishEarly,
    discard,
  }
}
