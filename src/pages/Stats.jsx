import { useMemo, useState } from 'react'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Skeleton from '../components/ui/Skeleton'
import ContributionHeatmap from '../components/dashboard/ContributionHeatmap'
import FocusMinutesCard from '../components/dashboard/FocusMinutesCard'
import TopSkillsCard from '../components/dashboard/TopSkillsCard'
import ProgressSwitch from '../components/layout/ProgressSwitch'
import { useAuth } from '../app/useAuth'
import { usePageTitle } from '../lib/usePageTitle'
import {
  addDaysToKey,
  dateKeyInTimeZone,
  formatCount,
  formatDuration,
  getProfileTimeZone,
  todayKeyInTimeZone,
} from '../lib/dates'
import { sumCommitXp } from '../lib/levels'
import { buildDailyActivity, computeMomentum, getActiveDates } from '../lib/momentum'
import {
  useActivityCommits,
  useFocusSessions,
  useGithubActivity,
} from '../features/dashboard/queries'
import { useSkillLevels } from '../features/skills/queries'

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
    { label: 'Focus session time', value: formatDuration(totalFocusMinutes) || '—' },
    { label: 'Total XP', value: formatCount(totalXp) },
    { label: 'Active days', value: `${formatCount(activeDates.length)} ${activeDates.length === 1 ? 'day' : 'days'}` },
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
      <div className="lg:hidden">
        <ProgressSwitch />
      </div>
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
          <section aria-label="Summary" className="border-y border-border py-4">
            <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 lg:grid-cols-6">
              {summaryItems.map((item) => (
                <div key={item.label} className="min-w-0">
                  <dt className="text-[13px] text-muted">{item.label}</dt>
                  <dd className="mt-1 text-[20px] font-semibold tracking-tight text-ink tabular-nums break-words">{item.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <div className="grid gap-5 lg:grid-cols-2">
            <FocusMinutesCard
              rows={chartRows}
              days={days}
              totalMinutes={chartMinutes}
              todayKey={todayKey}
              rangeDays={rangeDays}
              onRangeChange={setRangeDays}
            />
            <TopSkillsCard skills={topSkills} maxXp={maxSkillXp} />
          </div>

          <ContributionHeatmap byDate={byDate} todayKey={todayKey} />
        </>
      ) : null}
    </div>
  )
}

export default Stats
