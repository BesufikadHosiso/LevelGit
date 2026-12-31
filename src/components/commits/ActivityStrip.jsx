import { useRef, useState } from 'react'
import { formatDateKey, formatDuration } from '../../lib/dates'
import { buildActivityDays, buildMonthLabels, chunkWeeks } from '../../lib/commitGroups'
import { useFitWeeks } from '../../hooks/useFitWeeks'

const WEEKDAY_LABELS = ['', 'Mon', '', 'Wed', '', 'Fri', '']
const LEGEND_LEVELS = [0, 1, 2, 3, 4]
const DAY_FORMAT = new Intl.DateTimeFormat(undefined, {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
})

function describeDay(day) {
  const date = DAY_FORMAT.format(new Date(`${day.key}T12:00:00Z`))
  if (!day.count) return `${date}: no commits`
  const commits = `${day.count} ${day.count === 1 ? "commit" : "commits"}`
  return day.minutes ? `${date}: ${commits}, ${formatDuration(day.minutes)}` : `${date}: ${commits}`
}

const KEY_STEPS = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -7, ArrowRight: 7 }

const ActivityStrip = ({
  commits = [],
  timeZone = 'UTC',
  todayKey,
  selectedDay = '',
  onDaySelect,
  loading = false,
}) => {
  const gridRef = useRef(null)
  const cellRefs = useRef(new Map())
  const { weeks: weekCount, cell } = useFitWeeks(gridRef, { min: 8, max: 52 })
  const [focusKey, setFocusKey] = useState('')

  const days = buildActivityDays(loading ? [] : commits, timeZone, todayKey, weekCount * 7)
  const weeks = chunkWeeks(days)
  const months = buildMonthLabels(weeks)
  const pastDays = days.filter((day) => !day.isFuture)
  const totalCommits = pastDays.reduce((sum, day) => sum + day.count, 0)
  const activeDays = pastDays.filter((day) => day.count > 0).length
  const isInRange = (key) => pastDays.some((day) => day.key === key)
  const tabKey = isInRange(focusKey) ? focusKey : isInRange(selectedDay) ? selectedDay : todayKey

  const moveFocus = (event, index) => {
    let target = null
    if (event.key in KEY_STEPS) target = index + KEY_STEPS[event.key]
    else if (event.key === 'Home') target = 0
    else if (event.key === 'End') target = pastDays.length - 1
    if (target === null) return

    event.preventDefault()
    const day = days[target]
    if (!day || day.isFuture) return
    setFocusKey(day.key)
    cellRefs.current.get(day.key)?.focus()
  }

  return (
    <section
      aria-labelledby="activity-title"
      className="activity-heatmap border-y border-border py-4"
      style={cell ? { '--cell': `${cell}px` } : undefined}
    >
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
        <div className="flex min-w-0 items-baseline gap-2">
          <h2 id="activity-title" className="text-sm font-medium text-ink">Activity</h2>
          <p className="truncate text-xs text-muted">
            {loading
              ? 'Loading…'
              : `${totalCommits} ${totalCommits === 1 ? "commit" : "commits}'} on ${activeDays} ${activeDays === 1 ? "day" : "days}'} · last ${weekCount} weeks`}
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-faint" aria-hidden="true">
          <span className="mr-0.5">Less</span>
          {LEGEND_LEVELS.map((level) => (
            <span key={level} className="activity-legend-cell heat-cell" data-level={level} />
          ))}
          <span className="ml-0.5">More</span>
        </div>
      </div>

      <div className="activity-heatmap__body">
        <div className="activity-heatmap__weekdays text-faint" aria-hidden="true">
          {WEEKDAY_LABELS.map((label, index) => <span key={index}>{label}</span>)}
        </div>

        <div ref={gridRef} className="activity-heatmap__grid-wrap">
          <div className="activity-heatmap__months text-faint" aria-hidden="true">
            {months.map((month) => (
              <span key={month.index} style={{ '--col': month.index }}>{month.label}</span>
            ))}
          </div>

          <div
            role="group"
            aria-label="Commit activity by day. Use arrow keys to move, Enter to filter by a day."
            aria-busy={loading || undefined}
            className={`activity-heatmap__grid ${loading ? "motion-safe:animate-pulse" : ""}`}
          >
            {days.map((day, index) => day.isFuture ? (
              <span key={day.key} className="activity-cell" data-future="" aria-hidden="true" />
            ) : (
              <button
                key={day.key}
                ref={(node) => {
                  if (node) cellRefs.current.set(day.key, node)
                  else cellRefs.current.delete(day.key)
                }}
                type="button"
                data-compact=""
                disabled={loading}
                tabIndex={day.key === tabKey ? 0 : -1}
                className="activity-cell heat-cell"
                data-level={day.level}
                data-today={day.isToday ? '' : undefined}
                aria-pressed={selectedDay === day.key}
                aria-label={describeDay(day)}
                title={describeDay(day)}
                onFocus={() => setFocusKey(day.key)}
                onKeyDown={(event) => moveFocus(event, index)}
                onClick={() => onDaySelect?.(selectedDay === day.key ? '' : day.key)}
              />
            ))}
          </div>
        </div>
      </div>

      {selectedDay && (
        <div className="mt-3 flex items-center justify-between gap-2 text-xs text-muted">
          <span>Showing commits from {formatDateKey(selectedDay)}.</span>
          <button type="button" onClick={() => onDaySelect?.('')} className="min-h-9 underline underline-offset-4 hover:text-ink">
            Clear day
          </button>
        </div>
      )}
    </section>
  )
}

export default ActivityStrip
