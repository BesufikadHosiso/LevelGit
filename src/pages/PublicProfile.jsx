import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, RefreshCw, UserRound } from 'lucide-react'
import PublicShell from '../components/layout/PublicShell'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Skeleton from '../components/ui/Skeleton'
import ContributionHeatmap from '../components/dashboard/ContributionHeatmap'
import MomentumBar from '../components/dashboard/MomentumBar'
import ProfileHero from '../components/profile/ProfileHero'
import PublicCommitList from '../components/profile/PublicCommitList'
import PublicSkillLevels from '../components/profile/PublicSkillLevels'
import { usePublicProfile } from '../features/public/queries'
import {
  SAMPLE_COMMITS,
  SAMPLE_GITHUB_ACTIVITY,
  SAMPLE_PROFILE,
  SAMPLE_SKILL_LEVELS,
} from '../features/public/sampleProfile'
import { useActivityCommits, useGithubActivity } from '../features/dashboard/queries'
import { useSkillLevels, useCommitsWithSkills } from '../features/skills/queries'
import {
  formatCount,
  formatDuration,
  getProfileTimeZone,
  todayKeyInTimeZone,
} from '../lib/dates'
import { sumCommitXp } from '../lib/levels'
import { buildDailyActivity, computeMomentum, getActiveDates } from '../lib/momentum'
import { useProfileMeta } from '../lib/useProfileMeta'
import { buttonClasses } from '../lib/buttonStyles'

function ProfileUnavailable() {
  return (
    <div className="mx-auto max-w-md py-8 text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-surface-2 text-muted">
        <UserRound className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
      </span>
      <h1 className="mt-5 text-2xl font-semibold tracking-tight text-ink">
        Profile not available
      </h1>
      <p className="mt-2 text-base leading-relaxed text-muted">
        This profile doesn&apos;t exist or hasn&apos;t been made public yet.
      </p>
      <div className="mt-6 flex flex-col items-center gap-2">
        <Link
          to="/u/demo"
          className={buttonClasses({ variant: 'secondary', fullWidth: true, className: 'max-w-xs' })}
        >
          View sample
        </Link>
        <Link to="/" className={buttonClasses({ variant: 'ghost' })}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Go home
        </Link>
      </div>
    </div>
  )
}

function ProfileError({ onRetry }) {
  return (
    <div className="mx-auto max-w-md py-8 text-center">
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink">
        Profile could not load
      </h1>
      <p className="mt-2 text-base leading-relaxed text-muted">
        Check your connection and try again. Nothing on the profile has been changed.
      </p>
      <Button className="mt-6" onClick={onRetry}>
        <RefreshCw className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        Reload profile
      </Button>
    </div>
  )
}

function ProfileLoading() {
  return (
    <div className="space-y-5" role="status" aria-label="Loading profile">
      <Skeleton className="h-64 w-full rounded-card" />
      <div className="grid gap-5 md:grid-cols-2">
        <Skeleton className="h-80 w-full rounded-card" />
        <Skeleton className="h-80 w-full rounded-card" />
      </div>
      <Skeleton className="h-52 w-full rounded-card" />
    </div>
  )
}

const PublicProfile = () => {
  const { username = '' } = useParams()
  const [retryKey, setRetryKey] = useState(0)

  const profileQuery = usePublicProfile(username)
  const profile = profileQuery.data ?? null
  const queryError = profileQuery.error
  const isSample =
    username.toLowerCase() === 'demo' &&
    !profileQuery.isLoading &&
    !queryError &&
    !profile
  const activeProfile = isSample ? SAMPLE_PROFILE : profile
  const isLive = Boolean(profile?.id)

  const timeZone = getProfileTimeZone(activeProfile)
  const todayKey = todayKeyInTimeZone(timeZone)
  const shareUrl = `${window.location.origin}/u/${username}`
  const wrappedHref = `/u/${username || 'demo'}/wrapped/month`

  useProfileMeta({
    username: activeProfile?.username || username,
    displayName: activeProfile?.display_name,
    bio: activeProfile?.bio,
    goal: activeProfile?.goal,
    avatarUrl: activeProfile?.avatar_url,
    isPublic: Boolean(profile?.is_public) && !isSample,
  })

  const activityQuery = useActivityCommits({
    userId: profile?.id,
    timeZone,
    todayKey,
    enabled: isLive,
  })
  const githubQuery = useGithubActivity({ userId: profile?.id, todayKey, enabled: isLive })
  const skillLevelsQuery = useSkillLevels(profile?.id, { enabled: isLive })
  const recentCommitsQuery = useCommitsWithSkills(profile?.id, { enabled: isLive, limit: 200 })

  const activityCommits = useMemo(
    () => (isSample ? SAMPLE_COMMITS : activityQuery.data ?? []),
    [isSample, activityQuery.data],
  )
  const githubActivity = useMemo(
    () => (isSample ? SAMPLE_GITHUB_ACTIVITY : githubQuery.data ?? []),
    [isSample, githubQuery.data],
  )
  const skillLevels = useMemo(
    () => (isSample ? SAMPLE_SKILL_LEVELS : skillLevelsQuery.data ?? []),
    [isSample, skillLevelsQuery.data],
  )
  const recentCommits = useMemo(
    () =>
      isSample
        ? SAMPLE_COMMITS.slice(0, 5)
        : (recentCommitsQuery.data ?? []).slice(0, 5),
    [isSample, recentCommitsQuery.data],
  )

  const byDate = useMemo(
    () =>
      buildDailyActivity({
        commits: activityCommits,
        githubActivity,
        timeZone,
      }),
    [activityCommits, githubActivity, timeZone],
  )
  const activeDates = useMemo(() => getActiveDates(byDate), [byDate])
  const momentum = useMemo(
    () =>
      computeMomentum({
        activeDates,
        startedOn: activeProfile?.momentum_started_on,
        today: todayKey,
      }),
    [activeDates, activeProfile?.momentum_started_on, todayKey],
  )

  // Focus sessions stay private under RLS. Public time is the duration logged
  // with public commits, which is the evidence-backed part of the journal.
  const totalCommitMinutes = useMemo(
    () =>
      activityCommits.reduce(
        (total, commit) => total + Math.max(0, Number(commit.duration_minutes) || 0),
        0,
      ),
    [activityCommits],
  )
  const totalXp = useMemo(() => sumCommitXp(activityCommits), [activityCommits])

  const topSkills = useMemo(
    () =>
      [...skillLevels]
        .sort((a, b) => (Number(b.xp) || 0) - (Number(a.xp) || 0))
        .slice(0, 5),
    [skillLevels],
  )

  const isLoading =
    profileQuery.isLoading ||
    (isLive &&
      (activityQuery.isLoading ||
        githubQuery.isLoading ||
        skillLevelsQuery.isLoading ||
        recentCommitsQuery.isLoading))
  const loadError =
    queryError ||
    (isLive &&
      (activityQuery.error ||
        githubQuery.error ||
        skillLevelsQuery.error ||
        recentCommitsQuery.error))

  const retry = () => {
    profileQuery.refetch()
    activityQuery.refetch()
    githubQuery.refetch()
    skillLevelsQuery.refetch()
    recentCommitsQuery.refetch()
    setRetryKey((value) => value + 1)
  }

  const stats = [
    { label: 'Commits', value: formatCount(activityCommits.length) },
    { label: 'Commit time', value: formatDuration(totalCommitMinutes) || '—' },
    { label: 'Skill XP', value: formatCount(totalXp) },
    {
      label: 'Current streak',
      value: `${formatCount(momentum.currentRunDays)} ${momentum.currentRunDays === 1 ? 'day' : 'days'}`,
    },
  ]

  let content
  if (loadError) {
    content = <ProfileError onRetry={retry} />
  } else if (isLoading) {
    content = <ProfileLoading />
  } else if (!activeProfile?.id) {
    content = <ProfileUnavailable />
  } else {
    content = (
      <div key={retryKey} className="space-y-5">
        <ProfileHero
          profile={activeProfile}
          stats={stats}
          shareUrl={shareUrl}
          wrappedHref={wrappedHref}
          isSample={isSample}
        />

        <div className="grid gap-5 md:grid-cols-2">
          <Card as="section" padded={false} className="p-5 sm:p-6" aria-labelledby="profile-skills">
            <h2 id="profile-skills" className="text-base font-semibold text-ink">
              Skills
            </h2>
            <p className="mt-1 text-sm text-muted">Built from tagged commits.</p>
            <PublicSkillLevels skills={topSkills} />
          </Card>

          <Card as="section" padded={false} className="p-5 sm:p-6" aria-labelledby="profile-commits">
            <h2 id="profile-commits" className="text-base font-semibold text-ink">
              Recent commits
            </h2>
            <p className="mt-1 text-sm text-muted">The work behind the levels.</p>
            <PublicCommitList commits={recentCommits} timeZone={timeZone} />
          </Card>
        </div>

        <MomentumBar momentum={momentum} activeDates={activeDates} todayKey={todayKey} />
        <ContributionHeatmap byDate={byDate} todayKey={todayKey} />
      </div>
    )
  }

  return <PublicShell>{content}</PublicShell>
}

export default PublicProfile
