import { useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import CommitComposer from '../components/commits/CommitComposer'
import FocusSetup from '../features/focus/FocusSetup'
import FocusRunning from '../features/focus/FocusRunning'
import FocusComplete from '../features/focus/FocusComplete'
import { useAuth } from '../app/useAuth'
import { usePageTitle } from '../lib/usePageTitle'
import { useCreateFocusSession } from '../features/focus/queries'
import { useBackgroundTimer } from '../features/focus/useBackgroundTimer'
import {
  clampTotalMs,
  formatClock,
  minutesFromMs,
  readFocusPrefs,
  suggestFocusMs,
  writeFocusPrefs,
} from '../lib/focusTimer'
import {
  ensureNotificationRegistration,
  getNotificationPermission,
  primeChime,
  requestNotificationPermission,
} from '../lib/notifications'
import { clearFocusNag, isFocusPageVisible, notifyTimeUp } from '../lib/focusNotification'
import { clearFocusCompletion, readFocusCompletion, writeFocusCompletion } from '../lib/focusNotification'
import { useFocusImmersionState } from '../app/FocusImmersionContext'

const NO_PREFILL = {}

function normalizeCompletion(stored) {
  if (!stored) return null
  // Recover from an interrupted save (tab closed/refreshed mid-request).
  if (stored?.saving && !stored?.session) {
    if (stored.payload) {
      const recovered = {
        ...stored,
        saving: false,
        pendingSave: false,
        error: stored.error || 'Saving was interrupted. You can try again.',
      }
      writeFocusCompletion(recovered)
      return recovered
    }
    clearFocusCompletion()
    return null
  }
  return stored
}

function getInitialTotalMs(searchParams, prefs) {
  const raw = searchParams.get('minutes')
  if (raw != null && raw !== '') {
    const minutes = Number(raw)
    if (Number.isFinite(minutes)) {
      const clamped = clampTotalMs(Math.round(minutes) * 60 * 1000)
      if (clamped) return clamped
    }
  }
  return clampTotalMs(prefs.lastTotalMs) ?? 25 * 60 * 1000
}

const Focus = () => {
  const { user } = useAuth()
  const [searchParams] = useSearchParams()
  const { mutateAsync: saveFocusSession } = useCreateFocusSession(user?.id)
  const { setImmersion } = useFocusImmersionState()
  const [prefs] = useState(() => readFocusPrefs())
  const initialTotalMs = getInitialTotalMs(searchParams, prefs)
  const hasMinutesParam = searchParams.get('minutes') != null && searchParams.get('minutes') !== ''
  const [step, setStep] = useState(hasMinutesParam ? 'time' : 'energy')
  const [totalMs, setTotalMs] = useState(initialTotalMs)
  const [energy, setEnergy] = useState(() => prefs.energy || '')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [completion, setCompletion] = useState(() => normalizeCompletion(readFocusCompletion()))
  const [composer, setComposer] = useState(null)
  const [notificationState, setNotificationState] = useState(getNotificationPermission)
  const [idleDimmed, setIdleDimmed] = useState(false)
  const idleTimerRef = useRef(null)

  const handleComplete = useCallback(
    async (payload, finishedTimer, reason) => {
      setError('')
      const next = {
        payload,
        minutes: payload?.duration_minutes ?? minutesFromMs(finishedTimer?.durationMs ?? finishedTimer?.minutes * 60000),
        totalMs: finishedTimer?.durationMs ?? (finishedTimer?.minutes ?? 0) * 60000,
        energy: finishedTimer?.energy || '',
        reason,
        saving: true,
        pendingSave: false,
        session: null,
        error: '',
      }
      setCompletion(next)
      writeFocusCompletion(next)
      if (reason === 'natural' && isFocusPageVisible()) {
        void notifyTimeUp({ minutes: next.minutes })
      }
      setNotice('')

      try {
        const session = await saveFocusSession(payload)
        setCompletion((current) => {
          const saved = current ? { ...current, saving: false, session, pendingSave: false, error: '' } : current
          if (saved) writeFocusCompletion(saved)
          return saved
        })
      } catch (saveError) {
        const message = saveError?.message || 'Could not save this focus session.'
        setError(message)
        setCompletion((current) => {
          const failed = current ? { ...current, saving: false, pendingSave: false, error: message } : current
          if (failed) writeFocusCompletion(failed)
          return failed
        })
      }
    },
    [saveFocusSession],
  )

  const {
    timer,
    remainingMs,
    totalMs: runningTotalMs,
    canAddFiveMinutes,
    start,
    pause,
    resume,
    addFiveMinutes,
    finishEarly,
    discard,
  } = useBackgroundTimer({ onComplete: handleComplete })

  // Page title / tab title.
  const isPaused = timer?.status === 'paused'
  const showCompletion = !timer && Boolean(completion)
  const baseTitle = 'Focus · LevelGit'
  usePageTitle(
    timer
      ? `${formatClock(remainingMs)} ${isPaused ? 'paused' : 'left'} · Focus · LevelGit`
      : baseTitle,
  )

  // Keep browser tab title in sync even when usePageTitle isn't enough (it is).
  useEffect(() => {
    if (!timer) return undefined
    document.title = `${formatClock(remainingMs)} ${isPaused ? 'paused' : 'left'} · Focus · LevelGit`
    return undefined
  }, [timer, remainingMs, isPaused])

  // Sync completion from storage (background handler / other tabs).
  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.pathname === '/focus') {
      clearFocusNag()
      window.dispatchEvent(new CustomEvent('focus-completion-handled'))
    }
    const onUpdate = () => setCompletion(normalizeCompletion(readFocusCompletion()))
    window.addEventListener('focus-completion-updated', onUpdate)
    window.addEventListener('focus', onUpdate)
    document.addEventListener('visibilitychange', onUpdate)
    return () => {
      window.removeEventListener('focus-completion-updated', onUpdate)
      window.removeEventListener('focus', onUpdate)
      document.removeEventListener('visibilitychange', onUpdate)
    }
  }, [])

  // If a completion was created while the user was away, save it when they open Focus.
  useEffect(() => {
    if (!completion?.pendingSave || completion?.saving || completion?.session || !completion?.payload) return
    let cancelled = false
    const save = async () => {
      setCompletion((current) => {
        const next = current ? { ...current, saving: true, pendingSave: false, error: '' } : current
        if (next) writeFocusCompletion(next)
        return next
      })
      try {
        const session = await saveFocusSession(completion.payload)
        if (cancelled) return
        setCompletion((current) => {
          const next = current ? { ...current, saving: false, session, pendingSave: false, error: '' } : current
          if (next) writeFocusCompletion(next)
          return next
        })
      } catch (saveError) {
        if (cancelled) return
        const message = saveError?.message || 'Could not save this focus session.'
        setError(message)
        setCompletion((current) => {
          const next = current ? { ...current, saving: false, pendingSave: false, error: message } : current
          if (next) writeFocusCompletion(next)
          return next
        })
      }
    }
    void save()
    return () => { cancelled = true }
  }, [completion?.pendingSave, completion?.saving, completion?.session, completion?.payload, saveFocusSession])

  // Persist prefs.
  useEffect(() => {
    writeFocusPrefs({ minutes: minutesFromMs(totalMs), energy, lastTotalMs: totalMs })
  }, [totalMs, energy])

  // Idle dimming for running/paused session.
  useEffect(() => {
    if (!timer) return undefined

    const markActive = () => {
      setIdleDimmed(false)
      window.clearTimeout(idleTimerRef.current)
      idleTimerRef.current = window.setTimeout(() => setIdleDimmed(true), 3500)
    }
    idleTimerRef.current = window.setTimeout(() => setIdleDimmed(true), 3500)
    const events = ['mousemove', 'mousedown', 'touchstart', 'keydown', 'scroll', 'pointerdown']
    events.forEach((event) => window.addEventListener(event, markActive, { passive: true }))
    return () => {
      window.clearTimeout(idleTimerRef.current)
      events.forEach((event) => window.removeEventListener(event, markActive))
    }
  }, [timer])

  // Report immersion to shell.
  useEffect(() => {
    setImmersion({ active: Boolean(timer), dimmed: Boolean(timer) && idleDimmed })
  }, [timer, idleDimmed, setImmersion])

  useEffect(() => () => setImmersion({ active: false, dimmed: false }), [setImmersion])

  const chooseEnergy = (value) => {
    setEnergy(value)
    setTotalMs(suggestFocusMs({ energy: value || '' }))
    setStep('time')
  }

  const requestAlerts = async () => {
    if (notificationState === 'unsupported') return
    primeChime()
    const permission = await requestNotificationPermission()
    setNotificationState(permission)
    if (permission === 'granted') {
      await ensureNotificationRegistration()
      primeChime()
      setNotice('Timer alerts are on.')
      window.setTimeout(() => setNotice(''), 2500)
    }
  }

  const handleStart = () => {
    primeChime()
    clearFocusNag()
    clearFocusCompletion()
    setCompletion(null)
    setNotice('')
    setError('')
    start({ totalMs, energy })
  }

  const handleRepeatLast = () => {
    const lastMs = clampTotalMs(prefs.lastTotalMs) ?? 25 * 60 * 1000
    const lastEnergy = prefs.energy || ''
    primeChime()
    clearFocusNag()
    clearFocusCompletion()
    setCompletion(null)
    setNotice('')
    setError('')
    setEnergy(lastEnergy)
    setTotalMs(lastMs)
    start({ totalMs: lastMs, energy: lastEnergy })
  }

  const handleDiscard = () => {
    discard()
    setNotice('Session discarded. Nothing was saved.')
  }

  const handleFinishEarly = () => {
    finishEarly()
  }

  const retrySave = async () => {
    if (!completion?.payload) return
    setError('')
    setCompletion((current) => {
      const next = current ? { ...current, saving: true, pendingSave: false, error: '' } : current
      if (next) writeFocusCompletion(next)
      return next
    })
    try {
      const session = await saveFocusSession(completion.payload)
      setCompletion((current) => {
        const next = current ? { ...current, saving: false, session, pendingSave: false, error: '' } : current
        if (next) writeFocusCompletion(next)
        return next
      })
    } catch (saveError) {
      const message = saveError?.message || 'Could not save this focus session.'
      setError(message)
      setCompletion((current) => {
        const next = current ? { ...current, saving: false, pendingSave: false, error: message } : current
        if (next) writeFocusCompletion(next)
        return next
      })
    }
  }

  const logCommit = () => {
    if (!completion?.session) return
    setComposer({
      sessionId: completion.session.id,
      prefill: {
        duration_minutes: completion.payload?.duration_minutes ?? minutesFromMs(completion.totalMs ?? totalMs),
        energy: completion.energy || '',
      },
    })
  }

  const handleSaved = () => {
    setComposer(null)
    setCompletion(null)
    clearFocusCompletion()
    clearFocusNag()
    window.dispatchEvent(new CustomEvent('focus-completion-handled'))
    setNotice('Commit saved. Nice work.')
  }

  const startAnother = () => {
    setCompletion(null)
    clearFocusCompletion()
    clearFocusNag()
    window.dispatchEvent(new CustomEvent('focus-completion-handled'))
    setError('')
    setNotice('')
    setStep('energy')
  }

  const saveOnly = () => {
    setCompletion(null)
    clearFocusCompletion()
    clearFocusNag()
    window.dispatchEvent(new CustomEvent('focus-completion-handled'))
    setNotice('Session saved. You can log a commit from Commits.')
  }

  const activeEnergy = timer?.energy || energy
  const bgTone = activeEnergy === 'low'
    ? 'focus-tone-low'
    : activeEnergy === 'medium'
      ? 'focus-tone-medium'
      : activeEnergy === 'high'
        ? 'focus-tone-high'
        : 'focus-tone-neutral'

  return (
    <div className={`focus-page relative min-h-[calc(100dvh-10rem)] ${bgTone}`} data-energy={activeEnergy || 'neutral'}>
      <div className="focus-ambient" aria-hidden="true" />

      <div className="relative z-10 mx-auto flex min-h-[calc(100dvh-10rem)] w-full max-w-5xl flex-col px-0">
        {notice && !timer && !showCompletion && (
          <p role="status" className="mx-auto mb-4 w-full max-w-xl rounded-input border border-border bg-surface/80 px-4 py-3 text-center text-sm text-muted backdrop-blur-sm">
            {notice}
          </p>
        )}
        {error && !showCompletion && (
          <p role="alert" className="mx-auto mb-4 w-full max-w-xl rounded-input border border-danger/30 bg-danger/10 px-4 py-3 text-center text-sm text-danger">
            {error}
          </p>
        )}

        {timer ? (
          <FocusRunning
            timer={timer}
            remainingMs={remainingMs}
            totalMs={runningTotalMs}
            canAddFiveMinutes={canAddFiveMinutes}
            notificationState={notificationState}
            dimmed={idleDimmed}
            onPause={pause}
            onResume={resume}
            onAddFiveMinutes={addFiveMinutes}
            onFinishEarly={handleFinishEarly}
            onDiscard={handleDiscard}
            onEnableAlerts={requestAlerts}
          />
        ) : showCompletion ? (
          <FocusComplete
            completion={completion}
            onLogCommit={logCommit}
            onSaveOnly={saveOnly}
            onRetrySave={retrySave}
            onStartAnother={startAnother}
          />
        ) : (
          <FocusSetup
            step={step}
            energy={energy}
            totalMs={totalMs}
            lastPref={prefs}
            notificationState={notificationState}
            onChooseEnergy={chooseEnergy}
            onBack={() => setStep('energy')}
            onChangeTotalMs={setTotalMs}
            onQuickPick={(ms) => setTotalMs(clampTotalMs(ms) ?? 25 * 60 * 1000)}
            onStart={handleStart}
            onRepeatLast={handleRepeatLast}
            onEnableAlerts={requestAlerts}
          />
        )}
      </div>

      <CommitComposer
        open={Boolean(composer)}
        onClose={() => setComposer(null)}
        prefill={composer?.prefill ?? NO_PREFILL}
        focusSessionId={composer?.sessionId ?? null}
        onSaved={handleSaved}
      />
    </div>
  )
}

export default Focus
