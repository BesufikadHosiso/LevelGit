import { useMemo, useState } from 'react'
import { Plus, RotateCcw } from 'lucide-react'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Skeleton from '../components/ui/Skeleton'
import CommitComposer from '../components/commits/CommitComposer'
import MomentumBar from '../components/dashboard/MomentumBar'
import TodayCommits from '../components/dashboard/TodayCommits'
import ResumeCard from '../components/dashboard/ResumeCard'
import QuickTimer from '../components/dashboard/QuickTimer'
import ContributionHeatmap from '../components/dashboard/ContributionHeatmap'
import { useAuth } from '../app/useAuth'
import { usePageTitle } from '../lib/usePageTitle'
import {
  dateKeyInTimeZone,
  formatLongDateKey,
  getProfileTimeZone,
  todayKeyInTimeZone,
} from '../lib/dates'
import { buildDailyActivity, computeMomentum, getActiveDates } from '../lib/momentum'
import {
  useActivePath,
  useActivityCommits,
  useFocusSessions,
  useGithubActivity,
} from '../features/dashboard/queries'

function greetingFor(timeZone) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(new Date())
  const hour = Number(parts.find((part) => part.type === 'hour')?.value ?? 0)
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

const Today = () => {
  usePageTitle('Today · LevelGit')
  const { user, profile } = useAuth()
  const [composerOpen, setComposerOpen] = useState(false)

  const timeZone = getProfileTimeZone(profile)
  const todayKey = todayKeyInTimeZone(timeZone)

  const commitsQuery = useActivityCommits({ userId: user?.id, timeZone, todayKey })
  const focusQuery = useFocusSessions({ userId: user?.id, timeZone, todayKey })
  const githubQuery = useGithubActivity({ userId: user?.id, todayKey })
  const pathQuery = useActivePath({ userId: user?.id })

  const commits = useMemo(() => commitsQuery.data ?? [], [commitsQuery.data])
  const byDate = useMemo(
    () =>
      buildDailyActivity({
        commits,
        focusSessions: focusQuery.data ?? [],
        githubActivity: githubQuery.data ?? [],
        timeZone,
      }),
    [commits, focusQuery.data, githubQuery.data, timeZone],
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
  const todayCommits = useMemo(
    () =>
      commits.filter(
        (commit) => dateKeyInTimeZone(commit.committed_at, timeZone) === todayKey,
      ),
    [commits, timeZone, todayKey],
  )

  const lastCommit = commits[0] ?? null
  const displayName = profile?.display_name || profile?.username || 'there'
  const greeting = greetingFor(timeZone)

  const isLoading =
    commitsQuery.isLoading ||
    focusQuery.isLoading ||
    githubQuery.isLoading ||
    pathQuery.isLoading
  const error = commitsQuery.error || focusQuery.error || githubQuery.error

  const retry = () => {
    commitsQuery.refetch()
    focusQuery.refetch()
    githubQuery.refetch()
    pathQuery.refetch()
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm text-muted">{formatLongDateKey(todayKey)}</p>
          <h1 className="text-headline mt-1 font-semibold text-ink">
            {greeting}, {displayName}.
          </h1>
          <p className="mt-2 max-w-xl text-base leading-relaxed text-muted">
            {todayCommits.length > 0
              ? `${todayCommits.length} ${todayCommits.length === 1 ? 'commit' : 'commits'} logged today. Keep the thread going.`
              : 'What clicked today? One clear insight is enough to keep moving.'}
          </p>
        </div>
        <Button
          size="lg"
          onClick={() => setComposerOpen(true)}
          className="w-full shrink-0 sm:w-auto"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Log a commit
        </Button>
      </header>

      {error ? (
        <Card className="flex flex-col items-start gap-4 border-danger/30 sm:flex-row sm:items-center sm:justify-between">
          <div role="alert">
            <h2 className="text-base font-semibold text-ink">We couldn&apos;t load today.</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              {error.message || 'Check your connection and try again.'}
            </p>
          </div>
          <Button variant="secondary" onClick={retry} className="shrink-0">
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Try again
          </Button>
        </Card>
      ) : isLoading ? (
        <div className="space-y-6" aria-label="Loading today" role="status">
          <Skeleton className="h-44 w-full rounded-card" />
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.85fr)]">
            <div className="space-y-3">
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-28 w-full rounded-card" />
              <Skeleton className="h-28 w-full rounded-card" />
            </div>
            <div className="space-y-4">
              <Skeleton className="h-64 w-full rounded-card" />
              <Skeleton className="h-56 w-full rounded-card" />
            </div>
          </div>
        </div>
      ) : (
        <>
          <MomentumBar momentum={momentum} activeDates={activeDates} todayKey={todayKey} />

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.85fr)] lg:items-start">
            <TodayCommits
              commits={todayCommits}
              timeZone={timeZone}
              onLogCommit={() => setComposerOpen(true)}
            />

            <div className="space-y-6">
              <ResumeCard
                lastCommit={lastCommit}
                activePath={pathQuery.data}
                timeZone={timeZone}
                onLogCommit={() => setComposerOpen(true)}
              />
              <QuickTimer />
            </div>
          </div>

          <ContributionHeatmap byDate={byDate} todayKey={todayKey} />
        </>
      )}

      <CommitComposer open={composerOpen} onClose={() => setComposerOpen(false)} />
    </div>
  )
}

export default Today
