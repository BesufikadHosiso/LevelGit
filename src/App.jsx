import { useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import {
  BarChart3,
  GitCommitHorizontal,
  LayoutDashboard,
  Route as RouteIcon,
  Sparkles,
  Timer,
  Trophy,
} from 'lucide-react'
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
import Placeholder from './pages/Placeholder'
import PublicProfile from './pages/PublicProfile'
import Settings from './pages/Settings'
import Today from './pages/Today'
import Commits from './pages/Commits'
import Focus from './pages/Focus'
import Paths from './pages/Paths'
import Skills from './pages/Skills'
import Stats from './pages/Stats'
import Wrapped from './pages/Wrapped'
import PublicWrapped from './pages/PublicWrapped'

const appRoutes = [
  {
    path: '/today',
    eyebrow: 'Dashboard',
    title: 'Today',
    description: 'Your momentum, the commits you made today, and exactly where to pick up.',
    icon: LayoutDashboard,
  },
  {
    path: '/commits',
    eyebrow: 'Timeline',
    title: 'Commits',
    description: 'Every learning session, logged as a commit with meaning and evidence.',
    icon: GitCommitHorizontal,
  },
  {
    path: '/focus',
    eyebrow: 'Deep work',
    title: 'Focus',
    description: 'A distraction-free timer that ends in a commit — so the session turns into proof.',
    icon: Timer,
  },
  {
    path: '/paths',
    eyebrow: 'Direction',
    title: 'Paths',
    description: 'Break a learning goal into milestones and connect each step to a real commit.',
    icon: RouteIcon,
  },
  {
    path: '/skills',
    eyebrow: 'Skill tree',
    title: 'Skills',
    description: 'Watch tags roll up into levels built from what you actually committed.',
    icon: Sparkles,
  },
  {
    path: '/stats',
    eyebrow: 'Diagnostics',
    title: 'Stats',
    description: 'Trends for focus time, commits, and the technologies that dominate your learning.',
    icon: BarChart3,
  },
  {
    path: '/wrapped',
    eyebrow: 'Recap',
    title: 'Wrapped',
    description: 'Your week in commits, compiled into a shareable poster.',
    icon: Trophy,
  },
]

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
            {appRoutes
              .filter(
                (route) =>
                  ![
                    '/today',
                    '/commits',
                    '/focus',
                    '/paths',
                    '/skills',
                    '/stats',
                    '/wrapped',
                  ].includes(route.path),
              )
              .map((route) => (
                <Route key={route.path} path={route.path} element={<Placeholder {...route} />} />
              ))}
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
