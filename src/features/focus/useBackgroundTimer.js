import { useCallback, useEffect, useRef, useState } from 'react'
import {
  buildFocusSessionPayload,
  computeRemainingMs,
  createRunningTimer,
  elapsedMs,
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

  useEffect(() => {
    if (timer?.status !== 'running') return undefined

    const sync = () => setNow(Date.now())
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
  }, [timer?.status, timer?.endAt])

  const remainingMs = computeRemainingMs(timer, now)

  useEffect(() => {
    if (!timer || timer.status !== 'running' || remainingMs > 0) return
    const key = `${timer.startedAt}:${timer.endAt}`
    if (completedRef.current === key) return
    completedRef.current = key
    onCompleteRef.current?.(
      buildFocusSessionPayload(timer, { natural: true, now: timer.endAt }),
      timer,
      'natural',
    )
    setTimer(null)
  }, [remainingMs, timer])

  const start = useCallback(({ minutes, energy }) => {
    completedRef.current = null
    const next = createRunningTimer({ minutes, energy })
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
    elapsedMs: elapsedMs(timer, now),
    start,
    pause,
    resume,
    finishEarly,
    discard,
  }
}
