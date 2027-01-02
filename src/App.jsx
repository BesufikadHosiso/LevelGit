import { Suspense, lazy, useEffect, useRef } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import AppShell from './components/layout/AppShell'
import ScrollToTop from './components/ui/ScrollToTop'
import RouteErrorBoundary from './components/ui/RouteErrorBoundary'
import { GlobalLoadingOverlay, LoadingOverlaySignal } from './components/ui/LoadingOverlay'
import { captureReferral } from './lib/referral'
import { isRecoveryPending, clearRecoveryPending } from './lib/authFlow'
import { useAuth } from './app/useAuth'
import {
  RedirectIfAuthed,
  RequireAuth,
  RequireOnboarding,
} from './components/auth/RouteGuards'

const Landing = lazy(() => import('./pages/Landing'))
const Login = lazy(() => import('./pages/Login'))
const Signup = lazy(() => import('./pages/Signup'))
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'))
const Onboarding = lazy(() => import('./pages/Onboarding'))
const AuthCallback = lazy(() => import('./pages/AuthCallback'))
const PublicProfile = lazy(() => import('./pages/PublicProfile'))
const Settings = lazy(() => import('./pages/Settings'))
const ProfileSettings = lazy(() => import('./pages/ProfileSettings'))
const Profile = lazy(() => import('./pages/Profile'))
const Today = lazy(() => import('./pages/Today'))
const Commits = lazy(() => import('./pages/Commits'))
const Focus = lazy(() => import('./pages/Focus'))
const Paths = lazy(() => import('./pages/Paths'))
const PathDetail = lazy(() => import('./pages/PathDetail'))
const Skills = lazy(() => import('./pages/Skills'))
const Stats = lazy(() => import('./pages/Stats'))
const Wrapped = lazy(() => import('./pages/Wrapped'))
const PublicWrapped = lazy(() => import('./pages/PublicWrapped'))

function RouteFallback() {
  const location = useLocation()
  if (location.pathname === '/') return null
  return <LoadingOverlaySignal label="Loading…" />
}

function RecoverySessionBoundary() {
  const location = useLocation()
  const navigate = useNavigate()
  const { session, loading, signOut } = useAuth()
  const handled = useRef(false)

  useEffect(() => {
    if (loading) return
    if (!isRecoveryPending()) {
      handled.current = false
      return
    }
    if (!session) {
      clearRecoveryPending()
      return
    }
    if (location.pathname === '/forgot-password' || handled.current) return
    handled.current = true
    signOut().finally(() => {
      clearRecoveryPending()
      navigate('/login', { replace: true, state: { notice: 'Password reset was not completed. Sign in again to continue.' } })
    })
  }, [location.pathname, session, loading, signOut, navigate])

  return null
}

function App() {
  const location = useLocation()

  useEffect(() => {
    captureReferral(window.location.search)
  }, [])

  useEffect(() => {
    const handleOffline = () => toast.error('You are offline. Changes may not save until you reconnect.')
    const handleOnline = () => toast.success('Back online.')
    window.addEventListener('offline', handleOffline)
    window.addEventListener('online', handleOnline)
    return () => {
      window.removeEventListener('offline', handleOffline)
      window.removeEventListener('online', handleOnline)
    }
  }, [])

  return (
    <>
      <ScrollToTop />
      <GlobalLoadingOverlay />
      <RecoverySessionBoundary />
      <RouteErrorBoundary resetKey={location.pathname}>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/auth/callback" element={<AuthCallback />} />

            <Route element={<RedirectIfAuthed />}>
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
            </Route>
            <Route path="/forgot-password" element={<ForgotPassword />} />

            <Route element={<RequireOnboarding />}>
              <Route path="/onboarding" element={<Onboarding />} />
            </Route>

            <Route element={<RequireAuth />}>
              <Route element={<AppShell />}>
                <Route path="/today" element={<Today />} />
                <Route path="/commits" element={<Commits />} />
                <Route path="/focus" element={<Focus />} />
                <Route path="/paths" element={<Paths />} />
                <Route path="/paths/:pathId" element={<PathDetail />} />
                <Route path="/skills" element={<Skills />} />
                <Route path="/stats" element={<Stats />} />
                <Route path="/wrapped" element={<Wrapped />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/settings/profile" element={<ProfileSettings />} />
                <Route path="/profile" element={<Profile />} />
              </Route>
            </Route>

            <Route path="/u/:username/wrapped/:period" element={<PublicWrapped />} />
            <Route path="/u/:username" element={<PublicProfile />} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </RouteErrorBoundary>
    </>
  )
}

export default App
