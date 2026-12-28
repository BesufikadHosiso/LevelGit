import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useAuth } from '../../app/useAuth'
import { useToast } from '../../components/ui/useToast'
import { useCreateFocusSession } from './queries'
import { useBackgroundTimer } from './useBackgroundTimer'
import { FocusSessionContext } from './focusSessionContext'
import { FOCUS_COMPLETION_KEY, FOCUS_NAG_KEY } from '../../lib/focusNotification'
import {
  clearFocusCompletion,
  clearFocusNag,
  isFocusPageVisible,
  notifyTimeUp,
  readFocusCompletion,
  readFocusNag,
  startNagInterval,
  writeFocusCompletion,
  writeFocusNag,
} from '../../lib/focusNotification'
import { minutesFromMs } from '../../lib/focusTimer'
import { primeChime } from '../../lib/notifications'

function normalizeCompletion(stored) {
  if (!stored) return null
  // Recover from an interrupted save (tab closed/refreshed mid-request).
  if (stored?.saving && !stored?.session) {
    if (stored.payload) {
      return {
        ...stored,
        saving: false,
        pendingSave: false,
        error: stored.error || 'Saving was interrupted. You can try again.',
      }
    }
    return null
  }
  return stored
}

function completionKey(timer, reason, now) {
  if (!timer) return `early:${now}`
  return reason === 'natural'
    ? `${timer.startedAt}:${timer.endAt}`
    : `${timer.startedAt}:early:${now}`
}

function serialize(value) {
  return value ? JSON.stringify(value) : null
}

/**
 * Single authoritative focus-session state for the entire authenticated app.
 * Both Today and Focus consume this context; the timer is timestamp-based and
 * persisted in localStorage so navigation, background tabs, and reloads never
 * restart or drift the session.
 */
export function FocusSessionProvider({ children }) {
  const { user } = useAuth()
  const toast = useToast()
  const { mutateAsync: saveFocusSession } = useCreateFocusSession(user?.id)
  const [completion, setCompletion] = useState(() =>
    normalizeCompletion(readFocusCompletion()),
  )
  const completionRef = useRef(completion)
  const lastSerializedRef = useRef(serialize(completion))
  const nagRef = useRef(readFocusNag())
  const saveInFlightRef = useRef(false)

  useEffect(() => {
    completionRef.current = completion
    const serialized = serialize(completion)
    if (serialized !== lastSerializedRef.current) {
      lastSerializedRef.current = serialized
      writeFocusCompletion(completion)
    }
  }, [completion])

  const handleComplete = useCallback(
    async (payload, finishedTimer, reason) => {
      if (!payload) return
      const key = completionKey(finishedTimer, reason, Date.now())
      const existing = readFocusCompletion()
      // Guard against duplicate natural completion events (e.g. two tabs).
      if (reason === 'natural' && existing?.key === key && !existing?.pendingSave) {
        setCompletion(normalizeCompletion(existing))
        return
      }
      const next = {
        key,
        payload,
        minutes:
          payload?.duration_minutes ??
          minutesFromMs(finishedTimer?.durationMs ?? (finishedTimer?.minutes ?? 0) * 60000),
        totalMs: finishedTimer?.durationMs ?? (finishedTimer?.minutes ?? 0) * 60000,
        energy: finishedTimer?.energy || '',
        reason,
        saving: true,
        pendingSave: false,
        session: null,
        error: '',
      }
      completionRef.current = next
      setCompletion(next)

      if (reason === 'natural') {
        void notifyTimeUp({ minutes: next.minutes })
        if (!isFocusPageVisible()) {
          const nag = {
            startedAt: Date.parse(payload.ended_at) || Date.now(),
            minutes: next.minutes,
            key,
          }
          nagRef.current = nag
          writeFocusNag(nag)
        }
      }

      try {
        const session = await saveFocusSession(payload)
        setCompletion((current) =>
          current?.key === key
            ? { ...current, saving: false, session, pendingSave: false, error: '' }
            : current,
        )
      } catch (saveError) {
        const message = saveError?.message || 'Could not save this focus session.'
        toast.error(message)
        setCompletion((current) =>
          current?.key === key
            ? { ...current, saving: false, pendingSave: false, error: message }
            : current,
        )
      }
    },
    [saveFocusSession, toast],
  )

  const {
    start,
    pause,
    resume,
    addFiveMinutes,
    finishEarly,
    discard,
    ...timerSession
  } = useBackgroundTimer({ onComplete: handleComplete })

  const stopNag = useCallback(() => {
    if (!nagRef.current) return
    nagRef.current = null
    clearFocusNag()
  }, [])

  useEffect(() => {
    const stop = startNagInterval(() => nagRef.current)
    return stop
  }, [])

  useEffect(() => {
    const onHandled = () => stopNag()
    window.addEventListener('focus-completion-handled', onHandled)
    return () => window.removeEventListener('focus-completion-handled', onHandled)
  }, [stopNag])

  // Keep completion state in sync across tabs and when returning to the app.
  useEffect(() => {
    const onUpdate = () => {
      const stored = readFocusCompletion()
      if (serialize(stored) === lastSerializedRef.current) return
      setCompletion(normalizeCompletion(stored))
    }
    const onStorage = (event) => {
      if (event.key === FOCUS_COMPLETION_KEY) onUpdate()
      if (event.key === FOCUS_NAG_KEY) nagRef.current = readFocusNag()
      if (isFocusPageVisible()) stopNag()
    }
    window.addEventListener('focus-completion-updated', onUpdate)
    window.addEventListener('storage', onStorage)
    window.addEventListener('focus', onUpdate)
    document.addEventListener('visibilitychange', onUpdate)
    return () => {
      window.removeEventListener('focus-completion-updated', onUpdate)
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('focus', onUpdate)
      document.removeEventListener('visibilitychange', onUpdate)
    }
  }, [stopNag])

  // If a completion was created while the user was away, save it when they return.
  useEffect(() => {
    if (!completion?.pendingSave || completion?.saving || completion?.session || !completion?.payload) return
    if (saveInFlightRef.current) return
    let cancelled = false
    saveInFlightRef.current = true
    const save = async () => {
      setCompletion((current) =>
        current ? { ...current, saving: true, pendingSave: false, error: '' } : current,
      )
      try {
        const session = await saveFocusSession(completion.payload)
        if (cancelled) return
        setCompletion((current) =>
          current
            ? { ...current, saving: false, session, pendingSave: false, error: '' }
            : current,
        )
      } catch (saveError) {
        if (cancelled) return
        const message = saveError?.message || 'Could not save this focus session.'
        toast.error(message)
        setCompletion((current) =>
          current
            ? { ...current, saving: false, pendingSave: false, error: message }
            : current,
        )
      } finally {
        saveInFlightRef.current = false
      }
    }
    void save()
    return () => {
      cancelled = true
    }
  }, [completion?.pendingSave, completion?.saving, completion?.session, completion?.payload, saveFocusSession, toast])

  const clearCompletion = useCallback(() => {
    completionRef.current = null
    setCompletion(null)
    clearFocusCompletion()
    clearFocusNag()
    nagRef.current = null
    window.dispatchEvent(new CustomEvent('focus-completion-handled'))
  }, [])

  const startSession = useCallback(
    (options) => {
      primeChime()
      clearCompletion()
      return start(options)
    },
    [clearCompletion, start],
  )

  const discardSession = useCallback(() => {
    discard()
    toast.info('Session discarded. Nothing was saved.')
  }, [discard, toast])

  const retrySave = useCallback(async () => {
    const current = completionRef.current
    if (!current?.payload) return
    setCompletion((prev) =>
      prev ? { ...prev, saving: true, pendingSave: false, error: '' } : prev,
    )
    try {
      const session = await saveFocusSession(current.payload)
      setCompletion((prev) =>
        prev
          ? { ...prev, saving: false, session, pendingSave: false, error: '' }
          : prev,
      )
    } catch (saveError) {
      const message = saveError?.message || 'Could not save this focus session.'
      toast.error(message)
      setCompletion((prev) =>
        prev
          ? { ...prev, saving: false, pendingSave: false, error: message }
          : prev,
      )
    }
  }, [saveFocusSession, toast])

  const saveOnly = useCallback(() => {
    clearCompletion()
    toast.success('Session saved. You can log a commit from Commits.')
  }, [clearCompletion, toast])

  const startAnother = useCallback(() => {
    clearCompletion()
  }, [clearCompletion])

  const handleSaved = useCallback(() => {
    clearCompletion()
    toast.success('Commit saved. Nice work.')
  }, [clearCompletion, toast])

  const value = useMemo(
    () => ({
      ...timerSession,
      completion,
      hasCompletion: Boolean(completion),
      startSession,
      pauseSession: pause,
      resumeSession: resume,
      addFiveMinutes,
      finishEarly,
      discardSession,
      clearCompletion,
      retrySave,
      saveOnly,
      startAnother,
      handleSaved,
    }),
    [
      timerSession,
      pause,
      resume,
      addFiveMinutes,
      finishEarly,
      completion,
      startSession,
      discardSession,
      clearCompletion,
      retrySave,
      saveOnly,
      startAnother,
      handleSaved,
    ],
  )

  return <FocusSessionContext.Provider value={value}>{children}</FocusSessionContext.Provider>
}
