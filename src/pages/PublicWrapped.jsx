import { useMemo } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import PublicShell from '../components/layout/PublicShell'
import WrappedView from '../components/wrapped/WrappedView'
import { usePublicProfile } from '../features/public/queries'
import {
  SAMPLE_COMMITS,
  SAMPLE_GITHUB_ACTIVITY,
  SAMPLE_PROFILE,
  SAMPLE_SKILL_LEVELS,
} from '../features/public/sampleProfile'
import { useWrappedData } from '../features/wrapped/queries'
import { getProfileTimeZone, todayKeyInTimeZone } from '../lib/dates'
import { summarizeWrapped, isWrappedPeriod } from '../lib/wrapped'
import { useProfileMeta } from '../lib/useProfileMeta'

const PublicWrapped = () => {
  const { username = '', period = 'month' } = useParams()
  const navigate = useNavigate()
  const normalizedPeriod = isWrappedPeriod(period) ? period : 'month'

  const profileQuery = usePublicProfile(username)
  const profile = profileQuery.data ?? null
  const isSample =
    username.toLowerCase() === 'demo' &&
    !profileQuery.isLoading &&
    !profileQuery.error &&
    !profile
  const activeProfile = isSample ? SAMPLE_PROFILE : profile
  const isLive = Boolean(profile?.id)

  const timeZone = getProfileTimeZone(activeProfile)
  const todayKey = todayKeyInTimeZone(timeZone)
  const liveWrapped = useWrappedData({
    userId: profile?.id,
    profile,
    timeZone,
    todayKey,
    period: normalizedPeriod,
    enabled: isLive,
    includeFocus: false,
  })

  const sampleWrapped = useMemo(
    () =>
      summarizeWrapped({
        commits: SAMPLE_COMMITS,
        githubActivity: SAMPLE_GITHUB_ACTIVITY,
        skillLevels: SAMPLE_SKILL_LEVELS,
        profile: SAMPLE_PROFILE,
        period: normalizedPeriod,
        todayKey,
        timeZone,
        includeFocus: false,
      }),
    [normalizedPeriod, todayKey, timeZone],
  )

  useProfileMeta({
    username: activeProfile?.username || username,
    displayName: activeProfile?.display_name,
    bio: activeProfile?.bio,
    goal: activeProfile?.goal,
    avatarUrl: activeProfile?.avatar_url,
    isPublic: Boolean(profile?.is_public) && !isSample,
    wrappedPeriod: normalizedPeriod,
  })

  if (!isWrappedPeriod(period)) {
    return <Navigate to={`/u/${username}/wrapped/month`} replace />
  }

  const shareUrl = window.location.href
  const summary = isSample ? sampleWrapped : liveWrapped

  return (
    <PublicShell>
      <WrappedView
        username={activeProfile?.username || username}
        displayName={activeProfile?.display_name}
        summary={summary}
        period={normalizedPeriod}
        onPeriodChange={(next) =>
          navigate(`/u/${username}/wrapped/${next}`, { replace: true })
        }
        shareUrl={shareUrl}
        isLoading={profileQuery.isLoading || (!isSample && liveWrapped.isLoading)}
        error={profileQuery.error || (!isSample && liveWrapped.error)}
        onRetry={() => {
          profileQuery.refetch()
          liveWrapped.refetch()
        }}
        backHref={`/u/${username}`}
        isSample={isSample}
      />
    </PublicShell>
  )
}

export default PublicWrapped
