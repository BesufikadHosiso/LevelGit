import { Timer, TrendingUp, Zap, ChevronLeft, ChevronRight } from 'lucide-react'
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

  return (
    <Card
      as="section"
      className="p-4 sm:p-7 relative overflow-hidden backdrop-blur-xl bg-surface/90 border border-border transition-all duration-300 hover:border-border-strong group"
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
            <span className="font-mono text-3xl sm:text-5xl font-semibold leading-none tracking-tight text-ink tabular-nums">
              {formatDuration(totalMinutes) || '0 min'}
            </span>
            <span className="text-xs sm:text-sm font-medium text-muted">total focused time</span>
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

      <p className="mt-3 text-xs sm:text-sm leading-relaxed text-muted">
        Deep work sessions tracked in the selected time range.
      </p>

      {totalMinutes > 0 ? (
        <>
          {/* Responsive scrollable container for small screens to prevent squeezing dates and bars */}
          <div className="mt-6 pt-6 border-t border-border/60">
            <div className="flex items-center justify-between text-xs text-muted mb-2 px-1">
              <span className="font-medium">Daily Breakdown</span>
              <span className="flex items-center gap-1 text-[11px] text-faint sm:hidden">
                <ChevronLeft className="h-3 w-3" /> Scroll for dates <ChevronRight className="h-3 w-3" />
              </span>
            </div>

            <div className="w-full overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-border">
              <div 
                className="grid h-40 sm:h-44 items-end min-w-[340px] sm:min-w-full"
                style={{ 
                  gridTemplateColumns: `repeat(${days}, minmax(${days > 14 ? '22px' : '28px'}, 1fr))`,
                  gap: days > 14 ? '4px' : '8px'
                }}
                aria-label={`Focus minutes over the last ${days} days`}
              >
                {rows.map((row, index) => {
                  // Show labels smartly: always show first, last, and every ~3rd to 5th item depending on range
                  const labelEvery = days > 14 ? 5 : 2
                  const showLabel = index === 0 || index === rows.length - 1 || (index + 1) % labelEvery === 0
                  const isToday = row.date === todayKey
                  const rawDateLabel = formatDateKey(row.date, { includeYear: false })
                  // Extract cleaner short date like "Dec 20" -> "20" or "Dec 20"
                  const shortDate = rawDateLabel.includes(',') ? rawDateLabel.split(',')[0] : rawDateLabel
                  const heightPercent = row.minutes
                    ? Math.max(10, Math.round((row.minutes / maxMinutes) * 100))
                    : 4

                  return (
                    <li key={row.date} className="flex h-full min-w-0 flex-col justify-end gap-1.5 group/bar relative">
                      <span className="sr-only">
                        {formatDateKey(row.date)}: {row.minutes}{' '}
                        {row.minutes === 1 ? 'minute' : 'minutes'} of focus, {row.commits}{' '}
                        {row.commits === 1 ? 'commit' : 'commits'}
                      </span>

                      {/* Tooltip on hover */}
                      <div className="absolute -top-12 left-1/2 -translate-x-1/2 opacity-0 group-hover/bar:opacity-100 transition-opacity duration-200 pointer-events-none z-20 bg-ink text-on-accent text-[10px] font-mono px-2 py-1 rounded-md shadow-xl whitespace-nowrap">
                        <p className="font-semibold">{row.minutes}m focused</p>
                        <p className="text-faint">{shortDate}</p>
                      </div>

                      <div
                        className={cn(
                          'w-full rounded-t-md transition-all duration-300 relative',
                          row.minutes ? 'bg-gradient-to-t from-moss/90 to-moss group-hover/bar:brightness-110 shadow-sm' : 'bg-surface-2 rounded-full',
                          isToday && row.minutes > 0 && 'ring-2 ring-accent ring-offset-1 ring-offset-surface',
                        )}
                        style={{ height: `${heightPercent}%` }}
                        aria-hidden="true"
                      />

                      <div className="h-6 flex items-center justify-center overflow-hidden">
                        <span
                          className={cn(
                            'text-[10px] sm:text-xs font-mono text-muted whitespace-nowrap tracking-tighter',
                            isToday && 'font-bold text-accent',
                          )}
                          aria-hidden="true"
                          title={shortDate}
                        >
                          {showLabel ? shortDate.split(' ')[1] || shortDate : ''}
                        </span>
                      </div>
                    </li>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Clean modern summary metrics cards */}
          <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-border/60">
            <div className="p-3.5 sm:p-4 rounded-xl bg-surface-2/50 border border-border/40 flex items-center gap-3.5 transition-colors hover:bg-surface-2">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-moss-soft text-moss shrink-0 shadow-sm">
                <TrendingUp className="h-4 w-4" />
              </span>
              <div>
                <dt className="text-xs font-medium text-muted">Daily average</dt>
                <dd className="mt-0.5 font-mono text-base sm:text-lg font-semibold text-ink tabular-nums">
                  {formatDuration(averageMinutes) || '—'}
                </dd>
              </div>
            </div>

            <div className="p-3.5 sm:p-4 rounded-xl bg-surface-2/50 border border-border/40 flex items-center gap-3.5 transition-colors hover:bg-surface-2">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent shrink-0 shadow-sm">
                <Zap className="h-4 w-4" />
              </span>
              <div>
                <dt className="text-xs font-medium text-muted">Best day record</dt>
                <dd className="mt-0.5 font-mono text-base sm:text-lg font-semibold text-ink tabular-nums">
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
