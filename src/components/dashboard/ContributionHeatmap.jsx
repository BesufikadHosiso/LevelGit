import Card from '../ui/Card'
import { cn } from '../../lib/utils'
import { addDaysToKey, dateKeyToUtcDate } from '../../lib/dates'
import { isActiveDay } from '../../lib/momentum'

const HEAT_CLASSES = ['bg-heat-0', 'bg-heat-1', 'bg-heat-2', 'bg-heat-3', 'bg-heat-4']
const WEEKS = 20
const WEEKDAY_LABELS = ['', 'Mon', '', 'Wed', '', 'Fri', '']
const monthFormatter = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' })

function heatLevel(count) {
  if (!count) return 0
  if (count <= 2) return 1
  if (count <= 4) return 2
  if (count <= 7) return 3
  return 4
}

const ContributionHeatmap = ({ byDate = {}, todayKey }) => {
  const todayDow = dateKeyToUtcDate(todayKey).getUTCDay()
  const weekEnd = addDaysToKey(todayKey, 6 - todayDow)
  const startKey = addDaysToKey(weekEnd, -(WEEKS * 7 - 1))
  const days = Array.from({ length: WEEKS * 7 }, (_, index) => addDaysToKey(startKey, index))

  let total = 0
  let activeDays = 0
  for (const dateKey of days) {
    if (dateKey > todayKey) continue
    const day = byDate[dateKey]
    const heat = day?.heat ?? 0
    total += heat
    if (isActiveDay(day)) {
      activeDays += 1
    }
  }

  const monthLabels = Array.from({ length: WEEKS }, (_, week) => {
    if (week === WEEKS - 1) return ''
    const weekStart = days[week * 7]
    const month = dateKeyToUtcDate(weekStart).getUTCMonth()
    const previous = dateKeyToUtcDate(days[(week - 1) * 7]).getUTCMonth()
    if (week > 0 && month === previous) return ''
    return monthFormatter.format(dateKeyToUtcDate(weekStart))
  })

  const dayLabel = (value) => `${value} ${value === 1 ? 'day' : 'days'}`

  return (
    <Card
      as="section"
      className="p-4 sm:p-6"
      padded={false}
      aria-labelledby="contributions-title"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
        <div className="min-w-0">
          <h2 id="contributions-title" className="text-base font-semibold text-ink">
            Contributions
          </h2>

          <p className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-4xl font-medium leading-none tracking-tight text-ink tabular-nums">
              {total.toLocaleString()}
            </span>
            <span className="text-lg font-semibold text-ink">contributions</span>
          </p>

          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
            {total > 0
              ? `Across ${dayLabel(activeDays)} in the last ${WEEKS} weeks.`
              : 'Commits from this journal plus imported GitHub activity.'}
          </p>

          <div className="mt-4 flex items-center gap-2 text-xs text-muted" aria-hidden="true">
            <span>Less</span>
            <span className="flex items-center gap-1">
              {HEAT_CLASSES.map((tone) => (
                <span key={tone} className={cn('h-3 w-3 rounded-[3px]', tone)} />
              ))}
            </span>
            <span>More</span>
          </div>
        </div>

        <div className="heatmap w-full min-w-0 lg:max-w-[36rem]">
          <div className="flex gap-2">
            <div
              className="heatmap-weekdays shrink-0 text-[0.625rem] leading-none text-muted"
              aria-hidden="true"
            >
              {WEEKDAY_LABELS.map((label, index) => (
                <span key={index}>{label}</span>
              ))}
            </div>

            <div className="min-w-0 flex-1 pr-2 sm:pr-0">
              <div className="heatmap-months mb-1.5 text-[0.625rem] leading-none text-muted" aria-hidden="true">
                {monthLabels.map((label, index) => (
                  <span key={index}>{label}</span>
                ))}
              </div>

              <div
                className="heatmap-days"
                role="img"
                aria-label={`Contribution graph for the last ${WEEKS} weeks: ${dayLabel(activeDays)} and ${total.toLocaleString()} total contributions.`}
              >
                {days.map((dateKey) => {
                  const isFuture = dateKey > todayKey
                  const isToday = dateKey === todayKey
                  const count = byDate[dateKey]?.heat ?? 0

                  return (
                    <span
                      key={dateKey}
                      className={cn(
                        'heatmap-cell rounded-[4px]',
                        isFuture ? 'bg-transparent' : HEAT_CLASSES[heatLevel(count)],
                        isToday && 'outline outline-2 outline-offset-1 outline-accent',
                      )}
                      aria-hidden="true"
                    />
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Card>
  )
}

export default ContributionHeatmap
