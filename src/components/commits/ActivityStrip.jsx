import { formatDateKey } from '../../lib/dates'
import { buildActivityDays } from '../../lib/commitGroups'

const ActivityStrip = ({ commits = [], timeZone = 'UTC', todayKey, selectedDay = '', onDaySelect, loading = false }) => {
  const days = buildActivityDays(commits, timeZone, todayKey, 112)
  const weeks = Array.from({ length: 16 }, (_, index) => days.slice(index * 7, index * 7 + 7))
  let previousMonth = ''
  const monthLabels = weeks.map((week) => {
    const first = week[0]
    if (!first) return ''
    const date = new Date(`${first.key}T12:00:00Z`)
    const label = new Intl.DateTimeFormat(undefined, { month: 'short', timeZone: 'UTC' }).format(date)
    const monthKey = first.key.slice(0, 7)
    const show = monthKey !== previousMonth
    previousMonth = monthKey
    return show ? label : ''
  })

  return (
    <section aria-label="Commit activity over the last 16 weeks" className="border-y border-border py-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-xs font-semibold tracking-wide text-muted">ACTIVITY</h2>
        <div className="flex items-center gap-2 text-[11px] text-faint">
          <span>Less</span>
          {[0, 1, 2, 3, 4].map((level) => (
            <span key={level} className="h-2.5 w-2.5 rounded-[2px] heat-cell" data-level={level} aria-hidden="true" />
          ))}
          <span>More</span>
        </div>
      </div>
      <div className="overflow-x-auto pb-1">
        <div className="min-w-[560px]">
          <div className="mb-1 grid grid-cols-[repeat(16,minmax(0,1fr))] gap-1 pl-0">
            {monthLabels.map((label, index) => (
              <span key={index} className="text-[10px] text-faint">{label}</span>
            ))}
          </div>
          <div className="grid grid-cols-[repeat(16,minmax(0,1fr))] gap-1" role="group" aria-label="Choose a day to filter commits">
            {weeks.map((week, weekIndex) => (
              <div key={weekIndex} className="grid grid-rows-7 gap-1">
                {week.map((day) => (
                  <button
                    key={day.key}
                    type="button"
                    disabled={loading || day.isFuture}
                    onClick={() => onDaySelect?.(selectedDay === day.key ? '' : day.key)}
                    aria-pressed={selectedDay === day.key}
                    aria-label={`${formatDateKey(day.key)}: ${day.count} commits, ${day.minutes} minutes`}
                    title={`${formatDateKey(day.key)} · ${day.count} commits · ${day.minutes} min`}
                    className={`heat-cell h-3 w-3 rounded-[2px] border border-transparent transition-[outline-color] hover:outline hover:outline-1 hover:outline-border-strong focus-visible:outline-2 focus-visible:outline-accent ${day.isFuture ? 'opacity-30' : ''} ${selectedDay === day.key ? 'outline outline-2 outline-accent outline-offset-1' : ''}`}
                    data-level={day.level}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
      {selectedDay && (
        <div className="mt-2 flex items-center justify-between gap-2 text-xs text-muted">
          <span>Showing activity for {formatDateKey(selectedDay)}.</span>
          <button type="button" onClick={() => onDaySelect?.('')} className="min-h-9 underline underline-offset-4 hover:text-ink">Clear day</button>
        </div>
      )}
    </section>
  )
}

export default ActivityStrip
