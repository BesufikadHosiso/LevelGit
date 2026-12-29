import { Activity, PauseCircle } from 'lucide-react'
import Card from '../ui/Card'
import { cn } from '../../lib/utils'
import { addDaysToKey, formatDateKey } from '../../lib/dates'
import { MAX_FREEZES, momentumStatusText } from '../../lib/momentum'

const DAYS = 14

const dayLabel = (value) => `${value} ${value === 1 ? 'day' : 'days'}`

const MomentumBar = ({ momentum, activeDates = [], todayKey }) => {
  const activeSet = new Set(activeDates)
  const frozenSet = new Set(momentum?.frozenDates ?? [])
  const days = Array.from({ length: DAYS }, (_, index) =>
    addDaysToKey(todayKey, -(DAYS - 1 - index)),
  )
  const paused = Boolean(momentum?.paused)
  const hasActivity = Boolean(momentum?.hasActivity)
  const freezesRemaining = Math.max(0, Math.min(MAX_FREEZES, momentum?.freezesRemaining ?? 0))
  const streakDays = paused ? (momentum?.bestRunDays ?? 0) : (momentum?.currentRunDays ?? 0)

  return (
    <Card as="section" className="p-4 sm:p-5" padded={false} aria-labelledby="momentum-title">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
        <div className="min-w-0">
          <h2 id="momentum-title" className="text-base font-semibold text-ink">
            Momentum
          </h2>

          {hasActivity ? (
            paused ? (
              <p className="mt-1.5 text-xl font-semibold tracking-tight text-ink">
                Best run:{' '}
                <span className="font-mono tabular-nums">{dayLabel(streakDays)}</span>
              </p>
            ) : (
              <p className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span className="font-mono text-3xl font-medium leading-none tracking-tight text-ink tabular-nums">
                  {streakDays}
                </span>
                <span className="text-base font-semibold text-ink">day streak</span>
              </p>
            )
          ) : (
            <p className="mt-1.5 text-xl font-semibold tracking-tight text-ink">
              Start your streak
            </p>
          )}

          <p className="mt-1.5 flex items-start gap-2 text-sm leading-relaxed text-muted">
            {paused ? (
              <PauseCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber" aria-hidden="true" />
            ) : (
              <Activity className="mt-0.5 h-4 w-4 shrink-0 text-moss" aria-hidden="true" />
            )}
            <span>{momentumStatusText(momentum)}</span>
          </p>

          <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
            <div>
              <dt className="text-xs text-muted">Best run</dt>
              <dd className="mt-0.5 font-mono text-sm text-ink tabular-nums">
                {dayLabel(momentum?.bestRunDays ?? 0)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Active</dt>
              <dd className="mt-0.5 font-mono text-sm text-ink tabular-nums">
                {dayLabel(momentum?.activeDays ?? 0)}
              </dd>
            </div>
          </dl>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1" aria-hidden="true">
              {Array.from({ length: MAX_FREEZES }, (_, index) => (
                <span
                  key={index}
                  className={cn(
                    'h-2.5 w-2.5 rounded-full',
                    index < freezesRemaining
                      ? 'bg-amber'
                      : 'border border-border-strong bg-surface-2',
                  )}
                />
              ))}
            </span>
            <span className="text-xs text-muted">
              {freezesRemaining} of {MAX_FREEZES} freezes left
            </span>
          </div>
        </div>

        <div className="w-full min-w-0 shrink-0 lg:w-[22rem]">
          <div className="grid grid-cols-7 gap-1 sm:gap-1.5 mb-1" aria-hidden="true">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((label, index) => (
              <span key={index} className="text-center text-[11px] font-medium text-ink/65">
                {label}
              </span>
            ))}
          </div>
          <ol
            className="grid grid-cols-7 gap-1 sm:gap-1.5"
            aria-label="Activity over the last 14 days"
          >
            {days.map((dateKey) => {
              const isToday = dateKey === todayKey
              const isActive = activeSet.has(dateKey)
              const isFrozen = !isActive && frozenSet.has(dateKey)
              const status = isActive ? 'Active' : isFrozen ? 'Frozen' : 'No activity'
              const dayNumber = String(Number(dateKey.slice(8, 10)))

              return (
                <li key={dateKey}>
                  <span
                    className={cn(
                      'flex aspect-square flex-col items-center justify-center rounded-input border font-sans',
                      isActive
                        ? 'border-moss/40 bg-moss-soft text-moss font-semibold'
                        : isFrozen
                          ? 'border-amber/40 bg-amber-soft text-amber font-semibold'
                          : 'border-border bg-surface-2 text-muted',
                      isToday && 'ring-2 ring-accent ring-offset-1 ring-offset-surface',
                    )}
                    aria-hidden="true"
                    title={`${isToday ? 'Today, ' : ''}${formatDateKey(dateKey, { includeYear: false })}: ${status}`}
                  >
                    <span
                      className={cn(
                        'text-xs leading-none tabular-nums sm:text-sm',
                        isActive || isFrozen ? 'font-semibold' : 'font-medium',
                        !isActive && !isFrozen && 'text-ink/80',
                      )}
                    >
                      {dayNumber}
                    </span>
                  </span>
                  <span className="sr-only">
                    {isToday ? 'Today, ' : ''}
                    {formatDateKey(dateKey, { includeYear: false })}: {status}
                  </span>
                </li>
              )
            })}
          </ol>

          <ul className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
            <li className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-[3px] border border-moss/40 bg-moss-soft" />
              Active
            </li>
            <li className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-[3px] border border-amber/40 bg-amber-soft" />
              Frozen
            </li>
            <li className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-[3px] border border-border bg-surface-2 ring-2 ring-accent ring-offset-1 ring-offset-surface" />
              Today
            </li>
          </ul>
        </div>
      </div>
    </Card>
  )
}

export default MomentumBar
