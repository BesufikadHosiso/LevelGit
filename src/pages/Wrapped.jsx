import { useState } from 'react'
import WrappedView from '../components/wrapped/WrappedView'
import { useAuth } from '../app/useAuth'
import { useWrappedData } from '../features/wrapped/queries'
import { getProfileTimeZone, todayKeyInTimeZone } from '../lib/dates'
import { usePageTitle } from '../lib/usePageTitle'
import { isWrappedPeriod } from '../lib/wrapped'

const Wrapped = () => {
  usePageTitle('Wrapped · LevelGit')
  const { user, profile } = useAuth()
  const [period, setPeriod] = useState('month')
  const timeZone = getProfileTimeZone(profile)
  const todayKey = todayKeyInTimeZone(timeZone)
  const normalizedPeriod = isWrappedPeriod(period) ? period : 'month'

  const wrapped = useWrappedData({
    userId: user?.id,
    profile,
    timeZone,
    todayKey,
    period: normalizedPeriod,
    enabled: Boolean(user?.id),
  })

  const origin = import.meta.env.VITE_APP_URL || window.location.origin
  const shareUrl = `${origin.replace(/\/$/, '')}/u/${profile?.username || 'demo'}/wrapped/${normalizedPeriod}`

  return (
    <WrappedView
      username={profile?.username || 'you'}
      displayName={profile?.display_name}
      summary={wrapped}
      period={normalizedPeriod}
      onPeriodChange={setPeriod}
      shareUrl={shareUrl}
      isLoading={wrapped.isLoading}
      error={wrapped.error}
      onRetry={wrapped.refetch}
      backHref="/today"
      isOwner
    />
  )
}

export default Wrapped
