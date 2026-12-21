import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Bell, CircleCheck, Pause, Play, RotateCcw, Square, Timer } from 'lucide-react'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Modal from '../components/ui/Modal'
import CommitComposer from '../components/commits/CommitComposer'
import { useAuth } from '../app/useAuth'
import { usePageTitle } from '../lib/usePageTitle'
import { useCreateFocusSession } from '../features/focus/queries'
import { useBackgroundTimer } from '../features/focus/useBackgroundTimer'
import {
  ENERGY_OPTIONS,
  FOCUS_PRESETS,
  clampMinutes,
  formatClock,
  readFocusPrefs,
  suggestFocusMinutes,
  writeFocusPrefs,
} from '../lib/focusTimer'
import {
  alertTimerEnd,
  getNotificationPermission,
  primeChime,
  requestNotificationPermission,
  showTimerNotification,
} from '../lib/notifications'

const NO_PREFILL = {}
const ENERGY_CHOICES = [
  { value: '', label: 'Not sure', minutes: 25, hint: 'A steady block to get moving.' },
  ...ENERGY_OPTIONS,
]
const ENERGY_LABELS = {
  low: 'Low energy',
  medium: 'Medium energy',
  high: 'High energy',
}
const ENERGY_CHIP_STYLES = {
  low: 'border-indigo/25 bg-indigo-soft text-indigo',
  medium: 'border-amber/30 bg-amber-soft text-ink',
  high: 'border-transparent bg-accent-soft text-ink',
}
const ENERGY_DOT_STYLES = {
  low: 'bg-indigo',
  medium: 'bg-amber',
  high: 'bg-accent',
}

const Focus = () => {
  usePageTitle('Focus · LevelGit')
  const { user } = useAuth()
  const [searchParams] = useSearchParams()
  const { mutateAsync: saveFocusSession } = useCreateFocusSession(user?.id)
  const [prefs] = useState(() => readFocusPrefs())
  const [minutes, setMinutes] = useState(
    () => clampMinutes(searchParams.get('minutes')) ?? prefs.minutes,
  )
  const [energy, setEnergy] = useState(prefs.energy)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [completion, setCompletion] = useState(null)
  const [composer, setComposer] = useState(null)
  const [discardOpen, setDiscardOpen] = useState(false)
  const [notificationState, setNotificationState] = useState(getNotificationPermission)

  useEffect(() => {
    writeFocusPrefs({ minutes, energy })
  }, [minutes, energy])

  const handleComplete = useCallback(
    async (payload, finishedTimer, reason) => {
      setError('')
      setCompletion({
        payload,
        minutes: finishedTimer.minutes,
        energy: finishedTimer.energy,
        reason,
        saving: true,
        session: null,
      })
      setNotice(
        reason === 'natural'
          ? 'Time is up. Your session is being saved.'
          : 'Session stopped early. Your time is being saved.',
      )

      try {
        const session = await saveFocusSession(payload)
        setCompletion((current) =>
          current ? { ...current, saving: false, session } : current,
        )
        alertTimerEnd({
          title: 'Focus session complete',
          body: `${finishedTimer.minutes} minutes saved. Add a commit when you are ready.`,
        })
      } catch (saveError) {
        const message = saveError?.message || 'Could not save this focus session.'
        setError(message)
        setCompletion((current) =>
          current ? { ...current, saving: false, error: message } : current,
        )
      }
    },
    [saveFocusSession],
  )

  const { timer, remainingMs, elapsedMs, start, pause, resume, finishEarly, discard } =
    useBackgroundTimer({ onComplete: handleComplete })

  const chooseEnergy = (value) => {
    setEnergy(value)
    setMinutes(suggestFocusMinutes({ energy: value, hour: new Date().getHours() }))
  }

  const requestAlerts = async () => {
    if (notificationState === 'unsupported') return
    const permission = await requestNotificationPermission()
    setNotificationState(permission)
    if (permission === 'granted') {
      primeChime()
      showTimerNotification({
        title: 'Timer alerts are on',
        body: 'You will hear a chime when a focus session ends.',
        tag: 'levelgit-alerts-enabled',
      })
    }
  }

  const logCommit = () => {
    if (!completion?.session) return
    setComposer({
      sessionId: completion.session.id,
      prefill: {
        duration_minutes: completion.payload.duration_minutes,
        energy: completion.energy,
      },
    })
  }

  const retrySave = async () => {
    if (!completion) return
    setError('')
    setCompletion((current) => (current ? { ...current, saving: true, error: '' } : current))
    try {
      const session = await saveFocusSession(completion.payload)
      setCompletion((current) =>
        current ? { ...current, saving: false, session, error: '' } : current,
      )
    } catch (saveError) {
      const message = saveError?.message || 'Could not save this focus session.'
      setError(message)
      setCompletion((current) => (current ? { ...current, saving: false, error: message } : current))
    }
  }

  const handleSaved = () => {
    setComposer(null)
    setCompletion(null)
    setNotice('Focus session and commit saved. Nice work.')
  }

  const totalMs = timer ? timer.minutes * 60 * 1000 : minutes * 60 * 1000
  const progress = totalMs > 0 ? Math.min(totalMs, Math.max(0, elapsedMs)) : 0
  const minutesLeft = Math.ceil(remainingMs / 60000)

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <h1 className="text-headline font-semibold text-ink">Focus</h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted">
          One clear block of work. The timer follows your device clock, so it keeps counting in
          another tab or after a refresh — then turns into a commit with proof.
        </p>
      </header>

      {notice && (
        <p role="status" className="rounded-input bg-moss-soft px-4 py-3 text-sm text-ink">
          {notice}
        </p>
      )}
      {error && (
        <p role="alert" className="rounded-input border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
          {error}
        </p>
      )}

      {timer ? (
        <Card className="flex flex-col items-center px-5 py-8 text-center sm:px-10 sm:py-10">
          <div
            className="mt-5 font-mono text-display leading-none tracking-tight text-ink tabular-nums"
            aria-hidden="true"
          >
            {formatClock(remainingMs)}
          </div>
          <p role="status" className="sr-only">
            {timer.status === 'paused'
              ? `Paused. ${minutesLeft} ${minutesLeft === 1 ? 'minute' : 'minutes'} remaining.`
              : `${minutesLeft} ${minutesLeft === 1 ? 'minute' : 'minutes'} remaining.`}
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {timer.status === 'paused' && (
              <span className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-amber/30 bg-amber-soft px-3 py-1 text-xs font-medium text-ink">
                <span className="h-1.5 w-1.5 rounded-full bg-amber" aria-hidden="true" />
                <span className="focus-energy-label">Paused</span>
              </span>
            )}
            {timer.energy && (
              <span
                className={`inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${ENERGY_CHIP_STYLES[timer.energy]}`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${ENERGY_DOT_STYLES[timer.energy]}`}
                  aria-hidden="true"
                />
                <span className="focus-energy-label">{ENERGY_LABELS[timer.energy]}</span>
              </span>
            )}
            <span className="inline-flex min-h-8 items-center rounded-full border border-border bg-surface-2 px-3 py-1 font-mono text-xs text-muted">
              <span className="focus-energy-label">{timer.minutes} min session</span>
            </span>
          </div>

          <p className="mt-3 text-sm text-muted">
            {timer.status === 'paused'
              ? 'Resume when you are ready — paused time does not count.'
              : 'Work on one clear thing. This timer keeps counting in other tabs.'}
          </p>

          <progress
            className="progress-track mt-6 w-full"
            max={totalMs}
            value={progress}
            aria-label="Focus session progress"
            aria-valuetext={`${Math.round((progress / totalMs) * 100)} percent complete`}
          />

          <div className="mt-7 grid w-full gap-3 sm:grid-cols-2">
            {timer.status === 'running' ? (
              <Button size="lg" onClick={pause}>
                <Pause className="h-4 w-4" aria-hidden="true" />
                Pause
              </Button>
            ) : (
              <Button size="lg" onClick={resume}>
                <Play className="h-4 w-4" aria-hidden="true" />
                Resume
              </Button>
            )}
            <Button size="lg" variant="secondary" onClick={finishEarly}>
              <Square className="h-4 w-4" aria-hidden="true" />
              Finish early
            </Button>
          </div>
          <div className="mt-4 flex w-full flex-wrap items-center justify-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => setDiscardOpen(true)}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Discard session
            </Button>
            {notificationState === 'default' && (
              <Button variant="ghost" size="sm" onClick={requestAlerts}>
                <Bell className="h-4 w-4" aria-hidden="true" />
                Turn on alerts
              </Button>
            )}
            {notificationState === 'granted' && (
              <span className="text-sm text-muted">Browser alerts are on.</span>
            )}
          </div>
        </Card>
      ) : completion ? (
        <Card className="px-5 py-8 sm:px-10">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-moss-soft text-moss">
              <CircleCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="text-xl font-semibold tracking-tight text-ink">
                {completion.reason === 'early' ? 'Session wrapped up' : 'Time is up'}
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                {completion.minutes} minutes of focus
                {completion.energy ? ` · ${ENERGY_LABELS[completion.energy]}` : ''}.{' '}
                {completion.session
                  ? 'Saved to your journal. Add a commit to capture what you learned.'
                  : 'Nothing is stored until this session is saved.'}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            {completion.session ? (
              <>
                <Button size="lg" onClick={logCommit} className="sm:w-auto">
                  Log a commit
                </Button>
                <Button
                  size="lg"
                  variant="secondary"
                  onClick={() => {
                    setCompletion(null)
                    setNotice('Session saved without a commit. You can log one from Today.')
                  }}
                  className="sm:w-auto"
                >
                  Save session only
                </Button>
              </>
            ) : completion.saving ? (
              <p role="status" className="text-sm text-muted">Saving your session…</p>
            ) : (
              <Button size="lg" onClick={retrySave} className="sm:w-auto">
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Try saving again
              </Button>
            )}
          </div>
          {completion.session && (
            <Button
              variant="ghost"
              size="sm"
              className="mt-3"
              onClick={() => {
                setCompletion(null)
                setNotice('Ready when you are.')
              }}
            >
              Start another session
            </Button>
          )}
        </Card>
      ) : (
        <Card className="px-5 py-7 sm:px-8">
          <h2 className="text-lg font-semibold text-ink">Set up your session</h2>
          <p className="mt-1 text-sm text-muted">Suggestions follow your energy — change anything you like.</p>

          <fieldset className="mt-6">
            <legend className="text-sm font-medium text-ink">How is your energy?</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {ENERGY_CHOICES.map((option) => (
                <label key={option.label} className="relative cursor-pointer">
                  <input
                    type="radio"
                    name="focus-energy"
                    value={option.value}
                    checked={energy === option.value}
                    onChange={() => chooseEnergy(option.value)}
                    className="peer sr-only"
                  />
                  <span className="flex min-h-11 flex-col justify-center rounded-input border border-border bg-surface px-3.5 py-2 text-sm transition-colors duration-150 peer-checked:border-indigo peer-checked:bg-indigo-soft peer-checked:text-indigo peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                    <span className="font-medium">{option.label}</span>
                    <span className="text-xs text-muted">{option.hint}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-6">
            <legend className="text-sm font-medium text-ink">Session length</legend>
            <div className="mt-2 grid grid-cols-3 gap-2 rounded-input border border-border bg-surface-2 p-1">
              {FOCUS_PRESETS.map((option) => (
                <label key={option} className="relative cursor-pointer">
                  <input
                    type="radio"
                    name="focus-minutes"
                    value={option}
                    checked={minutes === option}
                    onChange={() => setMinutes(option)}
                    className="peer sr-only"
                  />
                  <span className="flex min-h-11 items-center justify-center rounded-input border border-transparent px-2 text-sm font-medium text-muted transition-colors duration-150 peer-checked:border-border peer-checked:bg-surface peer-checked:text-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                    {option} min
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <Button
            size="lg"
            fullWidth
            className="mt-7"
            onClick={() => {
              primeChime()
              start({ minutes, energy })
            }}
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            Start {minutes} minute focus
          </Button>
          <p className="mt-3 flex items-center justify-center gap-1.5 text-sm text-muted">
            <Timer className="h-3.5 w-3.5" aria-hidden="true" />
            Switching tabs will not reset this timer.
          </p>
          {notificationState === 'default' && (
            <div className="mt-1 flex justify-center">
              <Button variant="ghost" size="sm" onClick={requestAlerts}>
                <Bell className="h-4 w-4" aria-hidden="true" />
                Enable sound and timer alerts
              </Button>
            </div>
          )}
          {notificationState === 'denied' && (
            <p className="mt-1 text-center text-xs text-muted">
              Alerts are blocked. Allow notifications for this site in your browser settings to
              hear the timer chime.
            </p>
          )}
        </Card>
      )}

      <Modal
        isOpen={discardOpen}
        onClose={() => setDiscardOpen(false)}
        title="Discard this session?"
        variant="warning"
        confirmText="Discard session"
        onConfirm={() => {
          discard()
          setDiscardOpen(false)
          setNotice('Session discarded. Nothing was saved.')
        }}
      >
        The timer and any time already spent will be lost. Your commits and levels are untouched.
      </Modal>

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
