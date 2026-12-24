import { useEffect, useRef, useState } from 'react'
import { Bell, Pause, Play, Plus, RotateCcw, Square } from 'lucide-react'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import FocusRing from './FocusRing'
import { formatEndsAt, minutesFromMs } from '../../lib/focusTimer'

const ENERGY_LABELS = {
  low: 'Low energy',
  medium: 'Medium energy',
  high: 'High energy',
  '': 'Steady focus',
}

function HoldButton({ onConfirm, disabled, label, confirmLabel }) {
  const [holding, setHolding] = useState(false)
  const [progress, setProgress] = useState(0)
  const timerRef = useRef(null)
  const rafRef = useRef(null)
  const startRef = useRef(0)
  const doneRef = useRef(false)
  const DURATION = 900

  const clear = () => {
    window.clearTimeout(timerRef.current)
    window.cancelAnimationFrame(rafRef.current)
    timerRef.current = null
    rafRef.current = null
    startRef.current = 0
    setHolding(false)
    setProgress(0)
  }

  useEffect(() => () => clear(), [])

  const tick = (ts) => {
    const elapsed = ts - startRef.current
    const p = Math.min(1, elapsed / DURATION)
    setProgress(p)
    if (p < 1) {
      rafRef.current = window.requestAnimationFrame(tick)
    }
  }

  const start = (e) => {
    if (disabled || doneRef.current) return
    if (e.pointerType === 'mouse' && e.button !== 0) return
    e.currentTarget.setPointerCapture?.(e.pointerId)
    startRef.current = e.timeStamp || 0
    doneRef.current = false
    setHolding(true)
    setProgress(0)
    rafRef.current = window.requestAnimationFrame((ts) => {
      // Align start to first frame for smoothness.
      if (!startRef.current) startRef.current = ts
      startRef.current = ts
      tick(ts)
    })
    timerRef.current = window.setTimeout(() => {
      doneRef.current = true
      setProgress(1)
      clear()
      onConfirm()
    }, DURATION)
  }

  const cancel = () => {
    if (doneRef.current) return
    clear()
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onPointerDown={start}
      onPointerUp={cancel}
      onPointerLeave={cancel}
      onPointerCancel={cancel}
      onKeyDown={(e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault()
          onConfirm({ keyboard: true })
        }
      }}
      onBlur={cancel}
      onContextMenu={(e) => e.preventDefault()}
      className="relative inline-flex min-h-11 w-full max-w-[220px] select-none items-center justify-center gap-2 overflow-hidden rounded-input border border-border-strong bg-surface px-4 py-2.5 text-sm font-medium text-ink transition-[background-color,border-color,transform] duration-150 ease-standard hover:bg-surface-2 motion-safe:active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-40 sm:w-auto sm:min-w-[132px]"
      aria-label={label}
      aria-describedby={undefined}
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 bg-ink/8"
        style={{ width: `${progress * 100}%`, transition: holding ? 'none' : 'width 150ms ease' }}
      />
      <Square className="relative h-4 w-4" aria-hidden="true" />
      <span className="relative">{holding ? confirmLabel : label}</span>
    </button>
  )
}

const FocusRunning = ({
  timer,
  remainingMs,
  totalMs,
  canAddFiveMinutes,
  notificationState,
  dimmed = false,
  onPause,
  onResume,
  onAddFiveMinutes,
  onFinishEarly,
  onDiscard,
  onEnableAlerts,
}) => {
  const [confirmFinishOpen, setConfirmFinishOpen] = useState(false)
  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false)
  const isPaused = timer?.status === 'paused'
  const isRunning = timer?.status === 'running'
  const endsAt = isRunning && timer?.endAt ? formatEndsAt(timer.endAt) : ''
  const lastFive = isRunning && remainingMs <= 5 * 60 * 1000 && remainingMs > 0

  const handleFinishRequest = (meta) => {
    if (meta?.keyboard) {
      setConfirmFinishOpen(true)
      return
    }
    onFinishEarly()
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center py-6 sm:py-10">
      <h1 className="sr-only">{isPaused ? 'Focus session paused' : 'Focus session running'}</h1>
      <div className="focus-enter flex flex-col items-center">
        <FocusRing
          remainingMs={remainingMs}
          totalMs={totalMs}
          running={isRunning}
          paused={isPaused}
          lastFive={lastFive}
        />

        <div className="focus-enter focus-enter-2 mt-8 text-center">
          {isRunning && endsAt ? (
            <p className="text-base text-muted">
              Ends at <span className="font-medium text-ink tabular-nums">{endsAt}</span>
            </p>
          ) : (
            <p className="text-base text-muted">Take a breath. Resume when ready.</p>
          )}
          <p className="mt-2 text-sm text-muted">
            {ENERGY_LABELS[timer?.energy || ''] || ENERGY_LABELS['']}
            <span className="mx-2 text-faint" aria-hidden="true">·</span>
            <span className="tabular-nums">{minutesFromMs(totalMs)} min planned</span>
          </p>
        </div>

        <div className="focus-enter focus-enter-3 mt-10 flex w-full max-w-xl flex-col items-center gap-4">
          <div className="flex w-full flex-col items-center justify-center gap-3 sm:flex-row">
            {isRunning ? (
              <Button size="lg" onClick={onPause} className="w-full max-w-[220px] sm:w-auto sm:min-w-[160px]">
                <Pause className="h-4 w-4" aria-hidden="true" />
                Pause
              </Button>
            ) : (
              <Button size="lg" onClick={onResume} className="w-full max-w-[220px] sm:w-auto sm:min-w-[160px]">
                <Play className="h-4 w-4" aria-hidden="true" />
                Resume
              </Button>
            )}

            <div className={`w-full max-w-[220px] transition-opacity duration-500 motion-reduce:transition-none sm:w-auto ${dimmed ? 'opacity-25 hover:opacity-100 focus-within:opacity-100' : 'opacity-100'}`}>
              <Button
                size="lg"
                variant="secondary"
                onClick={onAddFiveMinutes}
                disabled={!canAddFiveMinutes}
                className="w-full sm:min-w-[160px]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                +5 min
              </Button>
            </div>
          </div>

          <div className={`flex flex-wrap items-center justify-center gap-3 transition-opacity duration-500 motion-reduce:transition-none ${dimmed ? 'opacity-25 hover:opacity-100 focus-within:opacity-100' : 'opacity-100'}`}>
            <HoldButton
              onConfirm={handleFinishRequest}
              disabled={false}
              label="Finish early"
              confirmLabel="Keep holding"
            />

            <button
              type="button"
              onClick={() => setConfirmDiscardOpen(true)}
              className="inline-flex min-h-11 items-center gap-2 rounded-input px-3 text-sm text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Discard
            </button>
          </div>

          <div className={`mt-2 min-h-6 text-center transition-opacity duration-500 motion-reduce:transition-none ${dimmed ? 'opacity-25 hover:opacity-100 focus-within:opacity-100' : 'opacity-100'}`}>
            {notificationState === 'default' ? (
              <button
                type="button"
                onClick={onEnableAlerts}
                className="inline-flex min-h-11 items-center gap-2 rounded-input px-2 text-sm text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
                Enable alerts
              </button>
            ) : notificationState === 'granted' ? (
              <p className="inline-flex min-h-11 items-center gap-2 px-2 text-sm text-muted">
                <Bell className="h-4 w-4" aria-hidden="true" />
                Alerts on
              </p>
            ) : notificationState === 'denied' ? (
              <p className="inline-flex min-h-11 items-center px-2 text-sm text-muted">
                Alerts blocked in browser
              </p>
            ) : (
              <p className="inline-flex min-h-11 items-center px-2 text-sm text-muted">
                Alerts not supported
              </p>
            )}
          </div>
        </div>
      </div>

      <Modal
        isOpen={confirmFinishOpen}
        onClose={() => setConfirmFinishOpen(false)}
        title="Finish this session?"
        variant="info"
        confirmText="Finish early"
        onConfirm={() => {
          setConfirmFinishOpen(false)
          onFinishEarly()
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
          onDiscard()
        }}
      >
        This timer will be cleared and nothing will be saved.
      </Modal>
    </div>
  )
}

export default FocusRunning
