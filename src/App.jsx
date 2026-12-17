import { Navigate, Route, Routes } from 'react-router-dom'
import {
  BarChart3,
  GitCommitHorizontal,
  LayoutDashboard,
  Route as RouteIcon,
  Settings,
  Sparkles,
  Timer,
  Trophy,
  UserRound,
} from 'lucide-react'
import AppShell from './components/layout/AppShell'
import PublicShell from './components/layout/PublicShell'
import ScrollToTop from './components/ui/ScrollToTop'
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
  {
    path: '/settings',
    eyebrow: 'Account',
    title: 'Settings',
    description: 'Profile, visibility, GitHub sync, and appearance.',
    icon: Settings,
  },
]

function App() {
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
            {appRoutes.map((route) => (
              <Route key={route.path} path={route.path} element={<Placeholder {...route} />} />
            ))}
          </Route>
        </Route>

        <Route
          path="/u/:username"
          element={
            <PublicShell>
              <Placeholder
                eyebrow="Public profile"
                title="Developer profile"
                description="A public view of commits, skill levels, contribution graph, and Wrapped cards."
                icon={UserRound}
              />
            </PublicShell>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

export default App
