import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Timer,
} from 'lucide-react'
import Card from '../ui/Card'
import Button from '../ui/Button'
import Modal from '../ui/Modal'
import HoldButton from '../../features/focus/HoldButton'
import { useFocusSession } from '../../features/focus/focusSessionContext'
import {
  FOCUS_PREFS_KEY,
  formatClock,
  minutesFromMs,
  readFocusPrefs,
  writeFocusPrefs,
} from '../../lib/focusTimer'
import { clearFocusNag } from '../../lib/focusNotification'

const PRESETS = [10, 25, 50]
const ENERGY_CHOICES = [
  { value: '', label: 'Steady' },
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
]

const ENERGY_LABELS = {
  low: 'Low energy',
  medium: 'Medium energy',
  high: 'High energy',
  '': 'Steady focus',
}

function initialSetup() {
  const prefs = readFocusPrefs()
  return {
    minutes: PRESETS.includes(prefs.minutes) ? prefs.minutes : 25,
    energy: prefs.energy,
  }
}

const LiveFocusCard = () => {
  const {
    timer,
    remainingMs,
    totalMs,
    canAddFiveMinutes,
    completion,
    startSession,
    pauseSession,
    resumeSession,
    addFiveMinutes,
    finishEarly,
    discardSession,
    retrySave,
    startAnother,
  } = useFocusSession()

  const [setup, setSetup] = useState(initialSetup)
  const [confirmFinishOpen, setConfirmFinishOpen] = useState(false)
  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false)

  // Keep idle presets aligned with changes made on the Focus page or in another tab.
  useEffect(() => {
    if (timer) return undefined
    const syncPrefs = () => setSetup(initialSetup())
    const onStorage = (event) => {
      if (event.key === FOCUS_PREFS_KEY) syncPrefs()
    }
    window.addEventListener('storage', onStorage)
    window.addEventListener('focus', syncPrefs)
    return () => {
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('focus', syncPrefs)
    }
  }, [timer])

  const updateSetup = (patch) => {
    setSetup((current) => {
      const next = { ...current, ...patch }
      writeFocusPrefs({
        energy: next.energy,
        minutes: next.minutes,
        lastTotalMs: next.minutes * 60 * 1000,
      })
      return next
    })
  }

  const handleStart = () => {
    const ms = setup.minutes * 60 * 1000
    writeFocusPrefs({
      energy: setup.energy,
      minutes: setup.minutes,
      lastTotalMs: ms,
    })
    clearFocusNag()
    startSession({ totalMs: ms, minutes: setup.minutes, energy: setup.energy })
  }

  const isPaused = timer?.status === 'paused'
  const progress = totalMs > 0 ? Math.min(1, Math.max(0, (totalMs - remainingMs) / totalMs)) : 0
  const remainingMinutes = Math.max(1, Math.ceil(remainingMs / 60000))
  const showCompletion = !timer && Boolean(completion)

  return (
    <Card as="section" className="p-4 sm:p-6" padded={false} aria-labelledby="live-focus-title">
      {timer ? (
        <>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-input bg-accent-soft text-accent">
                <Timer className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 id="live-focus-title" className="text-base font-semibold text-ink">
                  {isPaused ? 'Focus paused' : 'Focus running'}
                </h2>
                <p className="text-xs text-muted">
                  {isPaused ? 'Paused · countdown stopped' : 'Live · keeps counting in other tabs'}
                </p>
              </div>
            </div>
            <Link
              to="/focus"
              className="inline-flex min-h-11 items-center gap-1 rounded-input px-2 text-sm font-medium text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Open Focus
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="sr-only">(opens full focus view)</span>
            </Link>
          </div>

          <div className="mt-4">
            <p
              role="timer"
              aria-label={`${formatClock(remainingMs)} remaining`}
              className="font-mono text-4xl font-medium leading-none tracking-tight text-ink tabular-nums sm:text-5xl"
            >
              {formatClock(remainingMs)}
            </p>
            <p className="mt-2 text-sm text-muted">
              <span className="tabular-nums">{minutesFromMs(totalMs)} min planned</span>
              <span className="mx-2 text-faint" aria-hidden="true">·</span>
              <span className="tabular-nums">{remainingMinutes} min remaining</span>
              <span className="mx-2 text-faint" aria-hidden="true">·</span>
              <span>{ENERGY_LABELS[timer.energy || '']}</span>
            </p>
          </div>

          <div
            role="progressbar"
            aria-label="Focus session progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
            className="mt-4 h-2 w-full overflow-hidden rounded-full bg-surface-2"
          >
            <div
              className="h-full rounded-full bg-accent motion-safe:transition-[width] motion-safe:duration-500"
              style={{ width: `${progress * 100}%` }}
            />
          </div>

          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            {isPaused ? (
              <Button onClick={resumeSession} fullWidth>
                <Play className="h-4 w-4" aria-hidden="true" />
                Resume
              </Button>
            ) : (
              <Button onClick={pauseSession} fullWidth>
                <Pause className="h-4 w-4" aria-hidden="true" />
                Pause
              </Button>
            )}
            <Button
              variant="secondary"
              onClick={addFiveMinutes}
              disabled={!canAddFiveMinutes}
              fullWidth
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              +5 min
            </Button>
            <HoldButton
              label="Finish early"
              confirmLabel="Keep holding"
              onConfirm={(meta) => {
                if (meta?.keyboard) setConfirmFinishOpen(true)
                else finishEarly()
              }}
              className="w-full"
            />
            <Button
              variant="secondary"
              onClick={() => setConfirmDiscardOpen(true)}
              fullWidth
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Discard
            </Button>
          </div>
        </>
      ) : showCompletion ? (
        <>
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-input bg-moss-soft text-moss">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 id="live-focus-title" className="text-base font-semibold text-ink">
                Focus complete
              </h2>
              <p className="mt-0.5 text-sm text-muted" role="status">
                {completion.saving
                  ? `Saving your ${completion.minutes}-minute session…`
                  : completion.error
                    ? completion.error
                    : `${completion.minutes} minutes saved. Nice work.`}
              </p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {completion.error && !completion.session && (
              <Button variant="secondary" onClick={retrySave}>
                Retry save
              </Button>
            )}
            <Button onClick={startAnother}>Start another</Button>
            <Link
              to="/focus"
              className="inline-flex min-h-11 items-center gap-1 rounded-input px-2 text-sm font-medium text-indigo underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Log this session
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </>
      ) : (
        <>
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-input bg-accent-soft text-accent">
              <Timer className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 id="live-focus-title" className="text-base font-semibold text-ink">
                Quick focus
              </h2>
              <p className="mt-0.5 text-sm leading-relaxed text-muted">
                Pick a block and start here. It keeps counting if you switch tabs.
              </p>
            </div>
          </div>

          <fieldset className="mt-4">
            <legend className="text-xs font-medium text-muted">Duration</legend>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {PRESETS.map((option) => {
                const selected = setup.minutes === option
                return (
                  <label key={option} className="relative cursor-pointer">
                    <input
                      type="radio"
                      name="quick-focus-minutes"
                      value={option}
                      checked={selected}
                      onChange={() => updateSetup({ minutes: option })}
                      className="peer sr-only"
                    />
                    <span className="flex min-h-11 items-center justify-center rounded-input border border-border bg-surface px-2 text-sm font-medium text-muted transition-colors duration-150 hover:border-border-strong hover:bg-surface-2 hover:text-ink peer-checked:border-border-strong peer-checked:bg-surface-2 peer-checked:text-ink peer-checked:shadow-[inset_0_0_0_1px_var(--color-border-strong)] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                      <span className="tabular-nums">{option}</span>&nbsp;min
                    </span>
                  </label>
                )
              })}
            </div>
          </fieldset>

          <fieldset className="mt-3">
            <legend className="text-xs font-medium text-muted">Energy</legend>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {ENERGY_CHOICES.map((option) => {
                const selected = setup.energy === option.value
                return (
                  <label key={option.label} className="relative cursor-pointer">
                    <input
                      type="radio"
                      name="quick-focus-energy"
                      value={option.value}
                      checked={selected}
                      onChange={() => updateSetup({ energy: option.value })}
                      className="peer sr-only"
                    />
                    <span className="flex min-h-11 items-center justify-center rounded-input border border-border bg-surface px-2 text-xs font-medium text-muted transition-colors duration-150 hover:border-border-strong hover:bg-surface-2 hover:text-ink peer-checked:border-accent/40 peer-checked:bg-accent-soft peer-checked:text-accent peer-checked:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-accent)_28%,transparent)] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent sm:text-sm">
                      {option.label}
                    </span>
                  </label>
                )
              })}
            </div>
          </fieldset>

          <Button fullWidth className="mt-4" onClick={handleStart}>
            <Play className="h-4 w-4" aria-hidden="true" />
            Start {setup.minutes} min focus
          </Button>

          <div className="mt-2 flex justify-center">
            <Link
              to="/focus"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-input px-2 text-sm text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Custom time &amp; alerts
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="sr-only">(opens Focus settings)</span>
            </Link>
          </div>
        </>
      )}

      <Modal
        isOpen={confirmFinishOpen}
        onClose={() => setConfirmFinishOpen(false)}
        title="Finish this session?"
        variant="info"
        confirmText="Finish early"
        onConfirm={() => {
          setConfirmFinishOpen(false)
          finishEarly()
        }}
      >
        Your focused time will be saved. You can log a commit right after.
      </Modal>

      <Modal
        isOpen={confirmDiscardOpen}
        onClose={() => setConfirmDiscardOpen(false)}
        title="Discard this session?"
        variant="warning"
        confirmText="Discard session"
        onConfirm={() => {
          setConfirmDiscardOpen(false)
          discardSession()
        }}
      >
        This timer will be cleared and nothing will be saved.
      </Modal>
    </Card>
  )
}

export default LiveFocusCard
