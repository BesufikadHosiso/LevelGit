import Card from '../ui/Card'
import { cn } from '../../lib/utils'
import { addDaysToKey, dateKeyToUtcDate, formatDateKey } from '../../lib/dates'

const HEAT_CLASSES = ['bg-heat-0', 'bg-heat-1', 'bg-heat-2', 'bg-heat-3', 'bg-heat-4']
const WEEKS = 20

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
    const heat = byDate[dateKey]?.heat ?? 0
    if (heat > 0) {
      total += heat
      activeDays += 1
    }
  }

  return (
    <Card className="p-4 sm:p-6" padded={false}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-ink">Contributions</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            {total > 0
              ? `${total} contributions across ${activeDays} ${activeDays === 1 ? 'day' : 'days'} in the last ${WEEKS} weeks.`
              : 'Commits from this journal plus imported GitHub activity.'}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2 text-xs text-muted">
          <span>Less</span>
          <span className="flex items-center gap-1" aria-hidden="true">
            {HEAT_CLASSES.map((tone) => (
              <span key={tone} className={cn('h-3 w-3 rounded-[3px]', tone)} />
            ))}
          </span>
          <span>More</span>
        </div>
      </div>

      <div className="mt-5 overflow-x-auto pb-1">
        <div
          className="grid w-max grid-flow-col grid-rows-7 gap-1"
          role="img"
          aria-label={`Contribution graph for the last ${WEEKS} weeks: ${activeDays} active days and ${total} total contributions.`}
        >
          {days.map((dateKey) => {
            const isFuture = dateKey > todayKey
            const isToday = dateKey === todayKey
            const count = byDate[dateKey]?.heat ?? 0
            const manual = byDate[dateKey]?.commits ?? 0
            const github = byDate[dateKey]?.github ?? 0
            return (
              <span
                key={dateKey}
                title={
                  isFuture
                    ? undefined
                    : `${formatDateKey(dateKey)}: ${count} contribution${count === 1 ? '' : 's'}${manual ? ` (${manual} commit${manual === 1 ? '' : 's'})` : ''}${github ? ` · ${github} GitHub` : ''}`
                }
                className={cn(
                  'block h-3 w-3 rounded-[3px] sm:h-3.5 sm:w-3.5',
                  isFuture ? 'bg-transparent' : HEAT_CLASSES[heatLevel(count)],
                  isToday && 'outline outline-2 outline-offset-1 outline-accent',
                )}
                aria-hidden="true"
              />
            )
          })}
        </div>
      </div>
    </Card>
  )
}

export default ContributionHeatmap
