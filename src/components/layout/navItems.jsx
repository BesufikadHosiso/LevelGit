import {
  BarChart3,
  GitCommitHorizontal,
  LayoutDashboard,
  Route,
  Settings,
  Sparkles,
  Timer,
  Trophy,
} from 'lucide-react'

const NAV_ITEMS = [
  { name: 'Today', mobileLabel: 'Today', path: '/today', icon: LayoutDashboard },
  { name: 'Commits', mobileLabel: 'Commits', path: '/commits', icon: GitCommitHorizontal },
  { name: 'Focus', mobileLabel: 'Focus', path: '/focus', icon: Timer },
  { name: 'Paths', mobileLabel: 'Paths', path: '/paths', icon: Route },
  { name: 'Skills', mobileLabel: 'Skills', path: '/skills', icon: Sparkles },
  { name: 'Stats', mobileLabel: 'Stats', path: '/stats', icon: BarChart3 },
  { name: 'Wrapped', mobileLabel: 'Wrapped', path: '/wrapped', icon: Trophy },
  { name: 'Settings', mobileLabel: 'Settings', path: '/settings', icon: Settings },
]

export { NAV_ITEMS }
