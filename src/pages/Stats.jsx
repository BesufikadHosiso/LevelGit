import { useMemo, useState } from 'react'
import { BarChart3, Timer } from 'lucide-react'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import EmptyState from '../components/ui/EmptyState'
import Select from '../components/ui/Select'
import Skeleton from '../components/ui/Skeleton'
import ContributionHeatmap from '../components/dashboard/ContributionHeatmap'
import MomentumBar from '../components/dashboard/MomentumBar'
import { useAuth } from '../app/useAuth'
import { usePageTitle } from '../lib/usePageTitle'
import {
  addDaysToKey,
  dateKeyInTimeZone,
  formatCount,
  formatDateKey,
  formatDuration,
  getProfileTimeZone,
  todayKeyInTimeZone,
} from '../lib/dates'
import { sumCommitXp } from '../lib/levels'
import {
  buildDailyActivity,
  computeMomentum,
  getActiveDates,
} from '../lib/momentum'
import {
  useActivityCommits,
  useFocusSessions,
  useGithubActivity,
} from '../features/dashboard/queries'
import { useSkillLevels } from '../features/skills/queries'

const RANGE_OPTIONS = [
  { value: '7', label: 'Last 7 days' },
  { value: '14', label: 'Last 14 days' },
  { value: '30', label: 'Last 30 days' },
]

function focusMinutesByDate(sessions = [], timeZone) {
  const totals = {}
  for (const session of sessions) {
    const minutes = Math.max(0, Number(session.duration_minutes) || 0)
    if (!minutes) continue
    const key = dateKeyInTimeZone(session.ended_at || session.started_at, timeZone)
    if (!key) continue
    totals[key] = (totals[key] ?? 0) + minutes
  }
  return totals
}

const Stats = () => {
  usePageTitle('Stats · LevelGit')
  const { user, profile } = useAuth()
  const timeZone = getProfileTimeZone(profile)
  const todayKey = todayKeyInTimeZone(timeZone)

  const [rangeDays, setRangeDays] = useState('14')

  const commitsQuery = useActivityCommits({ userId: user?.id, timeZone, todayKey })
  const focusQuery = useFocusSessions({ userId: user?.id, timeZone, todayKey })
  const githubQuery = useGithubActivity({ userId: user?.id, todayKey })
  const skillLevelsQuery = useSkillLevels(user?.id)

  const commits = useMemo(() => commitsQuery.data ?? [], [commitsQuery.data])
  const focusSessions = useMemo(() => focusQuery.data ?? [], [focusQuery.data])
  const githubActivity = useMemo(() => githubQuery.data ?? [], [githubQuery.data])
  const skillLevels = useMemo(() => skillLevelsQuery.data ?? [], [skillLevelsQuery.data])

  const byDate = useMemo(
    () =>
      buildDailyActivity({
        commits,
        focusSessions,
        githubActivity,
        timeZone,
      }),
    [commits, focusSessions, githubActivity, timeZone],
  )
  const activeDates = useMemo(() => getActiveDates(byDate), [byDate])
  const momentum = useMemo(
    () =>
      computeMomentum({
        activeDates,
        startedOn: profile?.momentum_started_on,
        today: todayKey,
      }),
    [activeDates, profile?.momentum_started_on, todayKey],
  )

  const focusTotals = useMemo(
    () => focusMinutesByDate(focusSessions, timeZone),
    [focusSessions, timeZone],
  )
  const totalFocusMinutes = useMemo(
    () => Object.values(focusTotals).reduce((total, minutes) => total + minutes, 0),
    [focusTotals],
  )
  const totalXp = useMemo(() => sumCommitXp(commits), [commits])

  const days = Number(rangeDays)
  const chartRows = useMemo(
    () =>
      Array.from({ length: days }, (_, index) => {
        const date = addDaysToKey(todayKey, -(days - 1 - index))
        return {
          date,
          minutes: focusTotals[date] ?? 0,
          commits: byDate[date]?.commits ?? 0,
        }
      }),
    [days, todayKey, focusTotals, byDate],
  )
  const chartMinutes = chartRows.reduce((total, row) => total + row.minutes, 0)
  const maxMinutes = Math.max(60, ...chartRows.map((row) => row.minutes))

  const topSkills = useMemo(
    () =>
      [...skillLevels]
        .filter((skill) => Number(skill.xp) > 0)
        .sort((a, b) => Number(b.xp) - Number(a.xp))
        .slice(0, 5),
    [skillLevels],
  )
  const maxSkillXp = Math.max(1, ...topSkills.map((skill) => Number(skill.xp) || 0))

  const isLoading =
    commitsQuery.isLoading ||
    focusQuery.isLoading ||
    githubQuery.isLoading ||
    skillLevelsQuery.isLoading
  const error =
    commitsQuery.error || focusQuery.error || githubQuery.error || skillLevelsQuery.error

  const retry = () => {
    commitsQuery.refetch()
    focusQuery.refetch()
    githubQuery.refetch()
    skillLevelsQuery.refetch()
  }

  const summaryItems = [
    { label: 'Commits', value: formatCount(commits.length) },
    { label: 'Focus time', value: formatDuration(totalFocusMinutes) || '—' },
    { label: 'Total XP', value: formatCount(totalXp) },
    { label: 'Active days', value: formatCount(activeDates.length) },
    {
      label: 'Current streak',
      value: `${formatCount(momentum.currentRunDays)} ${momentum.currentRunDays === 1 ? 'day' : 'days'}`,
    },
    {
      label: 'Best streak',
      value: `${formatCount(momentum.bestRunDays)} ${momentum.bestRunDays === 1 ? 'day' : 'days'}`,
    },
  ]

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="text-headline font-semibold text-ink">Stats</h1>
          <p className="mt-3 text-base leading-relaxed text-muted">
            Patterns from your commits and focus sessions over the last 12 months.
          </p>
        </div>
        {error && <Button variant="secondary" onClick={retry}>Reload stats</Button>}
      </header>

      {error && (
        <Card>
          <h2 className="text-lg font-semibold text-ink">Stats could not load</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Check your connection, then reload. Nothing you logged has been changed.
          </p>
        </Card>
      )}

      {isLoading ? (
        <div className="space-y-5" role="status" aria-label="Loading stats">
          <Skeleton className="h-28 w-full rounded-card" />
          <div className="grid gap-5 lg:grid-cols-2">
            <Skeleton className="h-80 w-full rounded-card" />
            <Skeleton className="h-80 w-full rounded-card" />
          </div>
        </div>
      ) : !error ? (
        <>
          <Card padded={false} className="p-4 sm:p-5">
            <dl className="grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-3 lg:grid-cols-6">
              {summaryItems.map((item) => (
                <div key={item.label} className="min-w-0">
                  <dt className="text-xs text-muted">{item.label}</dt>
                  <dd className="mt-1 font-mono text-lg text-ink break-words">{item.value}</dd>
                </div>
              ))}
            </dl>
          </Card>

          <div className="grid gap-5 lg:grid-cols-2">
            <Card
              as="section"
              padded={false}
              aria-labelledby="focus-chart-heading"
              className="p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="min-w-0">
                  <h2 id="focus-chart-heading" className="text-lg font-semibold tracking-tight text-ink">
                    Focus minutes
                  </h2>
                  <p className="mt-1 text-sm text-muted">
                    {formatDuration(chartMinutes) || 'No focus time'} in the selected range.
                  </p>
                </div>
                <Select
                  label="Chart range"
                  value={rangeDays}
                  onChange={(event) => setRangeDays(event.target.value)}
                  options={RANGE_OPTIONS}
                  className="min-w-44"
                />
              </div>

              {chartMinutes > 0 ? (
                <ol
                  className="mt-6 grid h-36 items-end gap-1"
                  style={{ gridTemplateColumns: `repeat(${days}, minmax(0, 1fr))` }}
                  aria-label={`Focus minutes over the last ${days} days`}
                >
                  {chartRows.map((row, index) => {
                    const showLabel =
                      index === 0 || index === chartRows.length - 1 || index % 5 === 0
                    const label = formatDateKey(row.date, { includeYear: false })
                    return (
                      <li key={row.date} className="flex h-full min-w-0 flex-col justify-end gap-2">
                        <span className="sr-only">
                          {label}: {row.minutes} {row.minutes === 1 ? 'minute' : 'minutes'} of focus,{' '}
                          {row.commits} {row.commits === 1 ? 'commit' : 'commits'}
                        </span>
                        <span
                          className={`block w-full rounded-t-sm ${
                            row.minutes ? 'bg-moss' : 'bg-surface-2'
                          }`}
                          style={{
                            height: row.minutes
                              ? `${Math.max(4, Math.round((row.minutes / maxMinutes) * 100))}%`
                              : '2px',
                          }}
                          aria-hidden="true"
                        />
                        <span className="text-center text-xs text-muted" aria-hidden="true">
                          {showLabel ? label.replace(/\s/g, '') : ''}
                        </span>
                      </li>
                    )
                  })}
                </ol>
              ) : (
                <EmptyState
                  icon={Timer}
                  showBox={false}
                  title="No focus minutes yet"
                  description="Finish a focus session and its minutes will appear here."
                  className="mt-4"
                />
              )}
            </Card>

            <Card
              as="section"
              padded={false}
              aria-labelledby="top-skills-heading"
              className="p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="min-w-0">
                  <h2 id="top-skills-heading" className="text-lg font-semibold tracking-tight text-ink">
                    Top skills
                  </h2>
                  <p className="mt-1 text-sm text-muted">Ranked by XP from tagged commits.</p>
                </div>
                <Badge color="neutral">All time</Badge>
              </div>

              {topSkills.length > 0 ? (
                <ol className="mt-6 space-y-5">
                  {topSkills.map((skill) => {
                    const xp = Number(skill.xp) || 0
                    return (
                      <li key={skill.skill_id} className="min-w-0">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <span className="font-medium text-ink break-words">{skill.name}</span>
                          <span className="font-mono text-xs text-muted">
                            {formatCount(xp)} XP
                          </span>
                        </div>
                        <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-2">
                          <div
                            className="h-full rounded-full bg-indigo"
                            style={{ width: `${Math.round((xp / maxSkillXp) * 100)}%` }}
                            aria-hidden="true"
                          />
                        </div>
                        <p className="mt-1.5 text-xs text-muted">
                          Level {skill.level} · {formatCount(skill.commit_count)} commits
                        </p>
                      </li>
                    )
                  })}
                </ol>
              ) : (
                <EmptyState
                  icon={BarChart3}
                  showBox={false}
                  title="No skill XP yet"
                  description="Tag a commit with a skill and it will appear here."
                  className="mt-4"
                />
              )}
            </Card>
          </div>

          <MomentumBar momentum={momentum} activeDates={activeDates} todayKey={todayKey} />
          <ContributionHeatmap byDate={byDate} todayKey={todayKey} />
        </>
      ) : null}
    </div>
  )
}

export default Stats
