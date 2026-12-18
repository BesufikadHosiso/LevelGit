import { Activity, PauseCircle, Snowflake } from 'lucide-react'
import Card from '../ui/Card'
import { cn } from '../../lib/utils'
import { formatDateKey, addDaysToKey } from '../../lib/dates'
import { momentumStatusText } from '../../lib/momentum'

const DAYS = 14

const MomentumBar = ({ momentum, activeDates = [], todayKey }) => {
  const activeSet = new Set(activeDates)
  const frozenSet = new Set(momentum?.frozenDates ?? [])
  const days = Array.from({ length: DAYS }, (_, index) => addDaysToKey(todayKey, -(DAYS - 1 - index)))
  const paused = Boolean(momentum?.paused)
  const hasActivity = Boolean(momentum?.hasActivity)

  return (
    <Card className="p-4 sm:p-6" padded={false}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
        <div className="flex min-w-0 items-start gap-3">
          <span
            className={cn(
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-input',
              paused
                ? 'bg-amber-soft text-amber'
                : hasActivity
                  ? 'bg-moss-soft text-moss'
                  : 'bg-surface-2 text-muted',
            )}
          >
            {paused ? (
              <PauseCircle className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Activity className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            )}
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-ink">Momentum</h2>
            <p className="mt-0.5 text-sm leading-relaxed text-muted">
              {momentumStatusText(momentum)}
            </p>
            {momentum?.hasActivity && !paused && (
              <p className="mt-1 text-xs text-muted">
                {momentum.activeDays} active{' '}
                {momentum.activeDays === 1 ? 'day' : 'days'} logged so far
              </p>
            )}
          </div>
        </div>

        <div className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-border bg-surface-2 px-3 py-1.5 text-xs font-medium text-ink">
          <Snowflake className="h-4 w-4 text-amber" aria-hidden="true" />
          <span>
            {momentum?.freezesRemaining ?? 0} of 3 freezes left
          </span>
        </div>
      </div>

      <ol
        className="mt-5 grid grid-cols-[repeat(14,minmax(0,1fr))] gap-1.5"
        aria-label="Activity over the last 14 days"
      >
        {days.map((dateKey) => {
          const isToday = dateKey === todayKey
          const isActive = activeSet.has(dateKey)
          const isFrozen = frozenSet.has(dateKey)
          const status = isActive ? 'active' : isFrozen ? 'frozen' : 'no activity'
          return (
            <li key={dateKey} title={`${formatDateKey(dateKey, { includeYear: false })}: ${status}`}>
              <span
                className={cn(
                  'block h-7 rounded-md sm:h-8',
                  isActive
                    ? 'bg-moss'
                    : isFrozen
                      ? 'border border-amber/40 bg-amber-soft'
                      : 'bg-surface-2',
                  isToday && 'outline outline-2 outline-offset-2 outline-accent',
                )}
                aria-hidden="true"
              />
              <span className="sr-only">
                {isToday ? 'Today, ' : ''}
                {formatDateKey(dateKey, { includeYear: false })}: {status}
              </span>
            </li>
          )
        })}
      </ol>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-[3px] bg-moss" aria-hidden="true" />
          Active
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-[3px] border border-amber/40 bg-amber-soft" aria-hidden="true" />
          Frozen
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-[3px] bg-surface-2 outline outline-1 outline-offset-1 outline-border-strong" aria-hidden="true" />
          Today
        </span>
      </div>
    </Card>
  )
}

export default MomentumBar
