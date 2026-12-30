import { Activity, CalendarDays, Flame } from 'lucide-react'
import Card from '../ui/Card'
import { cn } from '../../lib/utils'
import { addDaysToKey, dateKeyToUtcDate, diffDateKeys, formatDateKey, formatWeekRangeLabel } from '../../lib/dates'
import { MAX_FREEZES, momentumStatusText } from '../../lib/momentum'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const FULL_WEEKDAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
]

const MomentumBar = ({ momentum, activeDates = [], todayKey }) => {
  const activeSet = new Set(activeDates)
  const frozenSet = new Set(momentum?.frozenDates ?? [])
  const freezesRemaining = Math.max(0, Math.min(MAX_FREEZES, momentum?.freezesRemaining ?? 0))
  const currentStreak = momentum?.currentRunDays ?? 0
  const bestStreak = momentum?.bestRunDays ?? 0
  const paused = Boolean(momentum?.paused)
  const hasActivity = Boolean(momentum?.hasActivity)
  const streakDays = paused ? bestStreak : currentStreak

  // Today is already expressed in the profile's timezone; derive the Monday–Sunday
  // week containing it so weekday labels and date cells always line up.
  const mondayOffset = todayKey ? (dateKeyToUtcDate(todayKey).getUTCDay() + 6) % 7 : 0
  const weekStart = todayKey ? addDaysToKey(todayKey, -mondayOffset) : ''
  const weekEnd = weekStart ? addDaysToKey(weekStart, 6) : ''
  const days = weekStart
    ? WEEKDAYS.map((label, index) => ({
        label,
        fullLabel: FULL_WEEKDAYS[index],
        dateKey: addDaysToKey(weekStart, index),
      }))
    : []

  const stats = [
    { label: 'Best streak', value: bestStreak },
    { label: 'Freezes left', value: freezesRemaining },
  ]

  return (
    <Card as="section" className="momentum-card" padded={false} aria-labelledby="momentum-title">
      <div className="momentum-inner">
        <header className="momentum-header">
          <h2 id="momentum-title" className="momentum-heading">
            <Activity className="momentum-icon" aria-hidden="true" />
            Your momentum
          </h2>
          <p className="momentum-month">
            <CalendarDays className="momentum-month-icon" aria-hidden="true" />
            <span>{formatWeekRangeLabel(weekStart, weekEnd)}</span>
          </p>
        </header>

        <div className="momentum-hero-row">
          <div className="momentum-hero">
            <Flame
              className="momentum-flame"
              fill="currentColor"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <div className="momentum-streak">
              <p className="momentum-streak-value">{streakDays}</p>
              <p className="momentum-streak-label">{paused ? 'Best streak' : 'Day streak'}</p>
              <p className="momentum-streak-note">
                {paused || !hasActivity
                  ? momentumStatusText(momentum)
                  : "You're building consistency."}
              </p>
            </div>
          </div>

          <dl className="momentum-stats">
            {stats.map(({ label, value }) => (
              <div key={label} className="momentum-stat">
                <dt className="momentum-stat-label">{label}</dt>
                <dd className="momentum-stat-value">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="momentum-activity">
          <h3 className="momentum-activity-title">Your activity</h3>
          <div className="momentum-calendar-row">
            <div className="momentum-calendar">
              <div className="momentum-weekdays" aria-hidden="true">
                {WEEKDAYS.map((label) => (
                  <span key={label} className="momentum-weekday">
                    {label}
                  </span>
                ))}
              </div>
              <ol className="momentum-dates" aria-label="Activity this week">
                {days.map(({ fullLabel, dateKey }) => {
                  const isToday = dateKey === todayKey
                  const isUpcoming = todayKey ? diffDateKeys(dateKey, todayKey) > 0 : false
                  const isActive = !isUpcoming && activeSet.has(dateKey)
                  const isFrozen = !isUpcoming && !isActive && frozenSet.has(dateKey)
                  const status = isUpcoming
                    ? 'Upcoming'
                    : isActive
                      ? 'Active'
                      : isFrozen
                        ? 'Frozen'
                        : 'No activity'
                  const description = `${isToday ? 'Today, ' : ''}${fullLabel} ${formatDateKey(
                    dateKey,
                    { includeYear: false },
                  )}: ${status}`

                  return (
                    <li key={dateKey}>
                      <span
                        className={cn(
                          'momentum-date',
                          isUpcoming && 'momentum-date--upcoming',
                          isToday && 'momentum-date--today',
                          !isToday && isActive && 'momentum-date--active',
                          !isToday && !isActive && isFrozen && 'momentum-date--frozen',
                        )}
                        aria-hidden="true"
                        title={description}
                      >
                        {Number(dateKey.slice(8, 10))}
                        {isActive && (
                          <span className="momentum-date-mark" aria-hidden="true">
                            ✓
                          </span>
                        )}
                        {isFrozen && (
                          <span className="momentum-date-mark" aria-hidden="true">
                            –
                          </span>
                        )}
                      </span>
                      <span className="sr-only">{description}</span>
                    </li>
                  )
                })}
              </ol>
            </div>

            <ul className="momentum-legend" aria-label="Activity legend">
              <li className="momentum-legend-item">
                <span className="momentum-key momentum-key--active" aria-hidden="true" />
                Active
              </li>
              <li className="momentum-legend-item">
                <span className="momentum-key momentum-key--frozen" aria-hidden="true" />
                Frozen
              </li>
              <li className="momentum-legend-item">
                <span className="momentum-key momentum-key--today" aria-hidden="true" />
                Today
              </li>
              <li className="momentum-legend-item">
                <span className="momentum-key momentum-key--upcoming" aria-hidden="true" />
                Upcoming
              </li>
            </ul>
          </div>
        </div>
      </div>
    </Card>
  )
}

export default MomentumBar
