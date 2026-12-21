import { useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import AppShell from './components/layout/AppShell'
import ScrollToTop from './components/ui/ScrollToTop'
import { captureReferral } from './lib/referral'
import {
  RedirectIfAuthed,
  RequireAuth,
  RequireOnboarding,
} from './components/auth/RouteGuards'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Onboarding from './pages/Onboarding'
import AuthCallback from './pages/AuthCallback'
import PublicProfile from './pages/PublicProfile'
import Settings from './pages/Settings'
import ProfileSettings from './pages/ProfileSettings'
import Profile from './pages/Profile'
import Today from './pages/Today'
import Commits from './pages/Commits'
import Focus from './pages/Focus'
import Paths from './pages/Paths'
import Skills from './pages/Skills'
import Stats from './pages/Stats'
import Wrapped from './pages/Wrapped'
import PublicWrapped from './pages/PublicWrapped'

function App() {
  useEffect(() => {
    captureReferral(window.location.search)
  }, [])

  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/auth/callback" element={<AuthCallback />} />

        <Route element={<RedirectIfAuthed />}>
          <Route path="/login" element={<Login />} />
        </Route>

        <Route element={<RequireOnboarding />}>
          <Route path="/onboarding" element={<Onboarding />} />
        </Route>

        <Route element={<RequireAuth />}>
          <Route element={<AppShell />}>
            <Route path="/today" element={<Today />} />
            <Route path="/commits" element={<Commits />} />
            <Route path="/focus" element={<Focus />} />
            <Route path="/paths" element={<Paths />} />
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
    </>
  )
}

export default App
