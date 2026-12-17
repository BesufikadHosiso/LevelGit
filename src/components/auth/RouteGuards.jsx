import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../app/useAuth'
import Spinner from '../ui/Spinner'
import { buttonClasses } from '../../lib/buttonStyles'

export function FullPageLoader({ label = 'Loading…' }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-bg text-muted">
      <Spinner label={label} />
      <p className="label-mono">{label}</p>
    </div>
  )
}

function ProfileErrorState() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-bg px-4 text-center">
      <p className="label-mono">Connection issue</p>
      <h1 className="font-display text-4xl tracking-tight text-ink">
        We couldn&apos;t load your profile.
      </h1>
      <p className="max-w-sm text-sm text-muted">
        Check your connection and try again. If this keeps happening, make sure the database schema
        has been applied.
      </p>
      <button type="button" onClick={() => window.location.reload()} className={buttonClasses({})}>
        Try again
      </button>
    </div>
  )
}

export function RequireAuth() {
  const { session, profile, loading, profileLoading, profileError } = useAuth()
  const location = useLocation()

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

  if (loading) return <FullPageLoader label="Checking your session…" />
  if (!session) return <Navigate to="/login" replace />
  if (profileLoading) return <FullPageLoader label="Loading your workspace…" />
  if (profile?.onboarded) return <Navigate to="/today" replace />
  return <Outlet />
}

export function RedirectIfAuthed() {
  const { session, profile, loading, profileLoading } = useAuth()

  if (loading) return <FullPageLoader label="Checking your session…" />
  if (!session) return <Outlet />
  if (profileLoading) return <FullPageLoader label="Loading your workspace…" />
  return <Navigate to={profile?.onboarded ? '/today' : '/onboarding'} replace />
}
