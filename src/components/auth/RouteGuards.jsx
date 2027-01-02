import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../app/useAuth'
import { isRecoveryPending } from '../../lib/authFlow'
import { consumeAuthReturnTo, safeAuthReturnTo } from '../../lib/authReturnTo'
import { LoadingError } from '../ui/LoadingError'
import { LoadingOverlaySignal } from '../ui/LoadingOverlay'

export function FullPageLoader({ label = 'Loading…' }) {
  return <LoadingOverlaySignal label={label} />
}

function ProfileErrorState() {
  return (
    <LoadingError
      fullScreen
      title="We couldn't load your profile."
      message="Check your connection and try again. If this keeps happening, make sure the database schema has been applied."
      onRetry={() => window.location.reload()}
    />
  )
}

export function RequireAuth() {
  const { session, profile, loading, profileLoading, profileError } = useAuth()
  const location = useLocation()

  if (isRecoveryPending()) return <Navigate to="/forgot-password" replace />
  if (loading) return <FullPageLoader label="Checking your session…" />
  if (!session) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  }
  if (profileLoading) return <FullPageLoader label="Loading your workspace…" />
  if (profileError && !profile) return <ProfileErrorState />
  if (!profile?.onboarded) return <Navigate to="/onboarding" replace />
  return <Outlet />
}

export function RequireOnboarding() {
  const { session, profile, loading, profileLoading } = useAuth()

  if (isRecoveryPending()) return <Navigate to="/forgot-password" replace />
  if (loading) return <FullPageLoader label="Checking your session…" />
  if (!session) return <Navigate to="/login" replace />
  if (profileLoading) return <FullPageLoader label="Loading your workspace…" />
  if (profile?.onboarded) return <Navigate to="/today" replace />
  return <Outlet />
}

export function RedirectIfAuthed() {
  const { session, profile, loading, profileLoading } = useAuth()
  const location = useLocation()

  if (loading) return <FullPageLoader label="Checking your session…" />
  if (!session) return <Outlet />
  if (isRecoveryPending()) return <Navigate to="/forgot-password" replace />
  if (profileLoading) return <FullPageLoader label="Loading your workspace…" />
  if (!profile?.onboarded) return <Navigate to="/onboarding" replace />
  const destination = safeAuthReturnTo(location.state?.from) || consumeAuthReturnTo()
  return <Navigate to={destination || '/today'} replace />
}
