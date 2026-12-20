import { Timer, TrendingUp, Zap } from 'lucide-react'
import Card from '../ui/Card'
import EmptyState from '../ui/EmptyState'
import Select from '../ui/Select'
import { cn } from '../../lib/utils'
import { formatDateKey, formatDuration } from '../../lib/dates'

const RANGE_OPTIONS = [
  { value: '7', label: 'Last 7 days' },
  { value: '14', label: 'Last 14 days' },
  { value: '30', label: 'Last 30 days' },
]

const FocusMinutesCard = ({
  rows = [],
  days = 14,
  totalMinutes = 0,
  todayKey,
  rangeDays,
  onRangeChange,
}) => {
  const maxMinutes = Math.max(60, ...rows.map((row) => row.minutes))
  const averageMinutes = rows.length ? Math.round(totalMinutes / rows.length) : 0
  const bestMinutes = rows.reduce((best, row) => Math.max(best, row.minutes), 0)
  const labelEvery = Math.max(1, Math.ceil(days / 7))

  return (
    <Card
      as="section"
      className="p-5 sm:p-7 relative overflow-hidden backdrop-blur-xl bg-surface/90 border border-border transition-all duration-300 hover:border-border-strong group"
      padded={false}
      aria-labelledby="focus-chart-heading"
    >
      {/* Apple-grade subtle ambient background glow */}
      <div className="absolute -top-24 -right-24 w-48 h-48 bg-moss/10 rounded-full blur-3xl pointer-events-none transition-opacity duration-500 group-hover:opacity-100 opacity-60" aria-hidden="true" />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-moss-soft text-moss" aria-hidden="true">
              <Timer className="h-4 w-4" />
            </span>
            <h2 id="focus-chart-heading" className="text-sm font-semibold tracking-wide uppercase text-muted">
              Focus Minutes
            </h2>
          </div>
          <p className="mt-3 flex flex-wrap items-baseline gap-2">
            <span className="font-mono text-4xl sm:text-5xl font-semibold leading-none tracking-tight text-ink tabular-nums">
              {formatDuration(totalMinutes) || '0 min'}
            </span>
            <span className="text-sm font-medium text-muted">total focused time</span>
          </p>
        </div>

        <Select
          aria-label="Chart range"
          value={rangeDays}
          onChange={(event) => onRangeChange(event.target.value)}
          options={RANGE_OPTIONS}
          containerClassName="w-full sm:w-auto"
          className="sm:min-w-40 bg-surface-2/80 border-border hover:border-border-strong transition-colors"
        />
      </div>

      <p className="mt-3 text-sm leading-relaxed text-muted">
        Deep work sessions tracked in the selected time range.
      </p>

      {totalMinutes > 0 ? (
        <>
          {/* Apple HIG styled interactive bar chart with glassmorphic height grid */}
          <div className="mt-6 pt-6 border-t border-border/60">
            <ol
              className={cn(
                'grid h-40 sm:h-44 items-end relative',
                days >= 30 ? 'gap-[2px]' : 'gap-1.5 sm:gap-2.5',
              )}
              style={{ gridTemplateColumns: `repeat(${days}, minmax(0, 1fr))` }}
              aria-label={`Focus minutes over the last ${days} days`}
            >
              {rows.map((row, index) => {
                const showLabel =
                  index === 0 ||
                  index === rows.length - 1 ||
                  (index + 1) % labelEvery === 0
                const isToday = row.date === todayKey
                const label = formatDateKey(row.date, { includeYear: false }).replace(/\s/g, '')
                const heightPercent = row.minutes
                  ? Math.max(8, Math.round((row.minutes / maxMinutes) * 100))
                  : 4

                return (
                  <li key={row.date} className="flex h-full min-w-0 flex-col justify-end gap-2 group/bar relative">
                    <span className="sr-only">
                      {formatDateKey(row.date)}: {row.minutes}{' '}
                      {row.minutes === 1 ? 'minute' : 'minutes'} of focus, {row.commits}{' '}
                      {row.commits === 1 ? 'commit' : 'commits'}
                    </span>

                    {/* Tooltip on hover (Apple HIG tooltip feel) */}
                    <div className="absolute -top-10 left-1/2 -translate-x-1/2 opacity-0 group-hover/bar:opacity-100 transition-opacity duration-200 pointer-events-none z-20 bg-ink text-on-accent text-[11px] font-mono px-2 py-1 rounded-md shadow-lg whitespace-nowrap">
                      {row.minutes}m ({row.date})
                    </div>

                    <div
                      className={cn(
                        'w-full rounded-t-lg transition-all duration-300 relative',
                        row.minutes ? 'bg-gradient-to-t from-moss/80 to-moss group-hover/bar:brightness-110 shadow-sm' : 'bg-surface-2 rounded-full',
                        isToday && row.minutes > 0 && 'ring-2 ring-accent ring-offset-1 ring-offset-surface',
                      )}
                      style={{ height: `${heightPercent}%` }}
                      aria-hidden="true"
                    />

                    <span
                      className={cn(
                        'text-center text-[11px] font-mono text-muted truncate',
                        isToday && 'font-semibold text-ink',
                      )}
                      aria-hidden="true"
                    >
                      {showLabel ? label : ''}
                    </span>
                  </li>
                )
              })}
            </ol>
          </div>

          {/* Clean modern summary metrics pill bar */}
          <dl className="mt-6 grid grid-cols-2 sm:grid-cols-2 gap-3 pt-4 border-t border-border/60">
            <div className="p-3.5 rounded-xl bg-surface-2/50 border border-border/40 flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-moss-soft text-moss shrink-0">
                <TrendingUp className="h-4 w-4" />
              </span>
              <div>
                <dt className="text-xs font-medium text-muted">Daily average</dt>
                <dd className="mt-0.5 font-mono text-base font-semibold text-ink tabular-nums">
                  {formatDuration(averageMinutes) || '—'}
                </dd>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-surface-2/50 border border-border/40 flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-soft text-accent shrink-0">
                <Zap className="h-4 w-4" />
              </span>
              <div>
                <dt className="text-xs font-medium text-muted">Best day record</dt>
                <dd className="mt-0.5 font-mono text-base font-semibold text-ink tabular-nums">
                  {formatDuration(bestMinutes) || '—'}
                </dd>
              </div>
            </div>
          </dl>
        </>
      ) : (
        <EmptyState
          icon={Timer}
          showBox={false}
          title="No focus minutes recorded yet"
          description="Complete a focus session in the Focus tab to start logging deep work."
          className="mt-6 p-6 rounded-2xl bg-surface-2/50 border border-dashed border-border"
        />
      )}
    </Card>
  )
}

export default FocusMinutesCard
