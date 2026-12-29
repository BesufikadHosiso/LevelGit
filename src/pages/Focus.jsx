import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import CommitComposer from '../components/commits/CommitComposer'
import FocusSetup from '../features/focus/FocusSetup'
import FocusRunning from '../features/focus/FocusRunning'
import FocusComplete from '../features/focus/FocusComplete'
import { usePageTitle } from '../lib/usePageTitle'
import { useFocusSession } from '../features/focus/focusSessionContext'
import { useToast } from '../components/ui/useToast'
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
import { clearFocusNag } from '../lib/focusNotification'
import { useFocusImmersionState } from '../app/FocusImmersionContext'

const NO_PREFILL = {}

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
  const [searchParams] = useSearchParams()
  const { setImmersion } = useFocusImmersionState()
  const [prefs] = useState(() => readFocusPrefs())
  const initialTotalMs = getInitialTotalMs(searchParams, prefs)
  const hasMinutesParam = searchParams.get('minutes') != null && searchParams.get('minutes') !== ''
  const [step, setStep] = useState(hasMinutesParam ? 'time' : 'energy')
  const [totalMs, setTotalMs] = useState(initialTotalMs)
  const [energy, setEnergy] = useState(() => prefs.energy || '')
  const toast = useToast()
  const [composer, setComposer] = useState(null)
  const [notificationState, setNotificationState] = useState(getNotificationPermission)
  const [idleDimmed, setIdleDimmed] = useState(false)
  const idleTimerRef = useRef(null)

  const {
    timer,
    remainingMs,
    totalMs: runningTotalMs,
    canAddFiveMinutes,
    completion,
    startSession,
    pauseSession,
    resumeSession,
    addFiveMinutes,
    finishEarly,
    discardSession,
    retrySave,
    saveOnly,
    startAnother,
    handleSaved,
  } = useFocusSession()

  // Page title / tab title.
  const isPaused = timer?.status === 'paused'
  const showCompletion = !timer && Boolean(completion)
  const baseTitle = 'Focus · LevelGit'
  usePageTitle(
    timer
      ? `${formatClock(remainingMs)} ${isPaused ? 'paused' : 'left'} · Focus · LevelGit`
      : baseTitle,
  )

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
      toast.success('Timer alerts are on.')
    }
  }

  const handleStart = () => {
    clearFocusNag()
    startSession({ totalMs, energy })
  }

  const handleRepeatLast = () => {
    const lastMs = clampTotalMs(prefs.lastTotalMs) ?? 25 * 60 * 1000
    const lastEnergy = prefs.energy || ''
    clearFocusNag()
    setEnergy(lastEnergy)
    setTotalMs(lastMs)
    startSession({ totalMs: lastMs, energy: lastEnergy })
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

  const onSaved = () => {
    setComposer(null)
    handleSaved()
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
        {timer ? (
          <FocusRunning
            timer={timer}
            remainingMs={remainingMs}
            totalMs={runningTotalMs}
            canAddFiveMinutes={canAddFiveMinutes}
            notificationState={notificationState}
            dimmed={idleDimmed}
            onPause={pauseSession}
            onResume={resumeSession}
            onAddFiveMinutes={addFiveMinutes}
            onFinishEarly={finishEarly}
            onDiscard={discardSession}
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
        onSaved={onSaved}
      />
    </div>
  )
}

export default Focus
