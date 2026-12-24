import { useMemo } from 'react'
import { ArrowLeft, Bell, Play } from 'lucide-react'
import Button from '../../components/ui/Button'
import TimeWheelPicker from './TimeWheelPicker'
import {
  FOCUS_MIN_ACTIVE_MINUTES,
  FOCUS_QUICK_MINUTES,
  clampTotalMs,
  splitTotalMs,
} from '../../lib/focusTimer'

const ENERGY_CHOICES = [
  { value: 'low', label: 'Low', hint: 'Gentle start. Easy win.' },
  { value: 'medium', label: 'Medium', hint: 'Steady focus. Good default.' },
  { value: 'high', label: 'High', hint: 'Deep work. Longer block.' },
  { value: '', label: 'Not sure', hint: 'A calm block to begin.' },
]

const TIPS = {
  low: 'A short block is enough to begin.',
  medium: 'Enough time to settle in.',
  high: 'Protect this time. One thing only.',
  '': 'Pick a time that feels easy to start.',
}

function formatDurationLabel(totalMs) {
  const { hours, minutes, seconds } = splitTotalMs(totalMs)
  if (hours > 0) {
    if (minutes === 0 && seconds === 0) return `${hours} hr`
    if (seconds === 0) return `${hours} hr ${minutes} min`
    return `${hours} hr ${minutes} min ${seconds} sec`
  }
  if (seconds === 0) return `${minutes} min`
  if (minutes === 0) return `${seconds} sec`
  return `${minutes} min ${seconds} sec`
}

const FocusSetup = ({
  step,
  energy,
  totalMs,
  lastPref,
  notificationState,
  onChooseEnergy,
  onBack,
  onChangeTotalMs,
  onQuickPick,
  onStart,
  onRepeatLast,
  onEnableAlerts,
}) => {
  const underTen = totalMs < FOCUS_MIN_ACTIVE_MINUTES * 60 * 1000
  const energyHint = TIPS[energy] || TIPS['']

  const lastLabel = useMemo(() => {
    if (!lastPref?.lastTotalMs) return null
    const e = lastPref.energy
    const eLabel = e === 'low' ? 'Low' : e === 'medium' ? 'Medium' : e === 'high' ? 'High' : 'Last time'
    return `${eLabel} · ${formatDurationLabel(lastPref.lastTotalMs)}`
  }, [lastPref])

  if (step === 'energy') {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center py-8 sm:py-14">
        <div className="focus-enter">
          <p className="text-sm font-medium text-muted">Focus</p>
          <h1 className="mt-3 text-balance font-display text-[clamp(2rem,1.4rem+3vw,3.75rem)] font-semibold leading-[1.04] tracking-tight text-ink">
            How&apos;s your energy?
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
            Pick the pace. We&apos;ll suggest a time.
          </p>
        </div>

        <div className="focus-enter focus-enter-2 mt-10 grid gap-3 sm:grid-cols-2">
          {ENERGY_CHOICES.map((option) => {
            const selected = energy === option.value
            return (
              <button
                key={option.label}
                type="button"
                onClick={() => onChooseEnergy(option.value)}
                aria-pressed={selected}
                className={`group flex min-h-[96px] flex-col justify-center rounded-card border px-5 py-5 text-left transition-[background-color,border-color,transform,color] duration-200 ease-standard motion-safe:active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  selected
                    ? 'border-accent bg-accent-soft/70 text-ink'
                    : 'border-border bg-surface/60 text-ink hover:border-border-strong hover:bg-surface'
                }`}
              >
                <span className="text-xl font-semibold tracking-tight">{option.label}</span>
                <span className={`mt-1.5 text-sm leading-relaxed ${selected ? 'text-muted' : 'text-muted'}`}>
                  {option.hint}
                </span>
              </button>
            )
          })}
        </div>

        <div className="focus-enter focus-enter-3 mt-8 flex flex-wrap items-center gap-3">
          {lastLabel && (
            <Button variant="secondary" onClick={onRepeatLast} className="w-full sm:w-auto">
              <Play className="h-4 w-4" aria-hidden="true" />
              Repeat last
            </Button>
          )}
          {notificationState === 'default' && (
            <button
              type="button"
              onClick={onEnableAlerts}
              className="inline-flex min-h-11 items-center gap-2 rounded-input px-2 text-sm text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              Enable alerts
            </button>
          )}
          {notificationState === 'granted' && (
            <span className="inline-flex min-h-11 items-center gap-2 px-2 text-sm text-muted">
              <Bell className="h-4 w-4" aria-hidden="true" />
              Alerts on
            </span>
          )}
          {lastLabel && (
            <span className="text-sm text-muted">{lastLabel}</span>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center py-8 sm:py-14">
      <div className="focus-enter flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-muted">
            {energy === 'low' ? 'Low energy' : energy === 'medium' ? 'Medium energy' : energy === 'high' ? 'High energy' : 'Your pace'}
          </p>
          <h1 className="mt-1 font-display text-[clamp(2rem,1.4rem+3vw,3.75rem)] font-semibold leading-[1.04] tracking-tight text-ink">
            How long?
          </h1>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface-2 text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          aria-label="Back"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      <p className="focus-enter focus-enter-2 mt-4 max-w-xl text-base leading-relaxed text-muted">
        {energyHint}
      </p>

      <div className="focus-enter focus-enter-2 mt-10 sm:mt-12">
        <TimeWheelPicker totalMs={totalMs} onChange={(ms) => onChangeTotalMs(clampTotalMs(ms) ?? 60_000)} />
      </div>

      <div className="focus-enter focus-enter-3 mt-8">
        <div className="flex flex-wrap items-center justify-center gap-2">
          {FOCUS_QUICK_MINUTES.map((m) => {
            const ms = m * 60 * 1000
            const selected = totalMs === ms
            return (
              <button
                key={m}
                type="button"
                onClick={() => onQuickPick(ms)}
                aria-pressed={selected}
                className={`inline-flex min-h-11 min-w-[72px] items-center justify-center rounded-full border px-4 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  selected
                    ? 'border-ink bg-ink text-bg'
                    : 'border-border bg-transparent text-muted hover:border-border-strong hover:text-ink'
                }`}
              >
                {m} min
              </button>
            )
          })}
        </div>

        <div className="mx-auto mt-8 flex w-full max-w-md flex-col items-center gap-3 px-1">
          <Button size="lg" fullWidth onClick={onStart}>
            <Play className="h-4 w-4" aria-hidden="true" />
            Start focus
          </Button>
        </div>

        <div className="mt-5 text-center">
          {underTen ? (
            <p className="text-sm text-muted">
              Under {FOCUS_MIN_ACTIVE_MINUTES} minutes won&apos;t count toward momentum.
            </p>
          ) : (
            <p className="text-sm text-faint">
              {formatDurationLabel(totalMs)} · You can add time later.
            </p>
          )}
        </div>

        <div className="mt-4 flex justify-center">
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
            <span className="inline-flex min-h-11 items-center gap-2 px-2 text-sm text-muted">
              <Bell className="h-4 w-4" aria-hidden="true" />
              Alerts on
            </span>
          ) : notificationState === 'denied' ? (
            <p className="text-sm text-muted">Alerts are blocked in your browser.</p>
          ) : null}
        </div>
      </div>
    </div>
  )
}

export default FocusSetup
