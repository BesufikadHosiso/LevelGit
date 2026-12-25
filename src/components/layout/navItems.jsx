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

// Items for the Desktop Sidebar (the full 8 items)
const DESKTOP_NAV_ITEMS = [
  { name: 'Today', path: '/today', icon: LayoutDashboard },
  { name: 'Commits', path: '/commits', icon: GitCommitHorizontal },
  { name: 'Focus', path: '/focus', icon: Timer },
  { name: 'Paths', path: '/paths', icon: Route },
  { name: 'Skills', path: '/skills', icon: Sparkles },
  { name: 'Stats', path: '/stats', icon: BarChart3 },
  { name: 'Wrapped', path: '/wrapped', icon: Trophy },
  { name: 'Settings', path: '/settings', icon: Settings },
]

// Items for the Mobile Bottom Bar (excluding Settings)
const BOTTOM_NAV_ITEMS = [
  { name: 'Today', path: '/today', icon: LayoutDashboard },
  { name: 'Commits', path: '/commits', icon: GitCommitHorizontal },
  { name: 'Focus', path: '/focus', icon: Timer },
  { name: 'Paths', path: '/paths', icon: Route },
  { name: 'Skills', path: '/skills', icon: Sparkles },
]

const PROGRESS_ITEMS = [
  { name: 'Skills', path: '/skills' },
  { name: 'Stats', path: '/stats' },
  { name: 'Wrapped', path: '/wrapped' },
]

export { DESKTOP_NAV_ITEMS, BOTTOM_NAV_ITEMS, PROGRESS_ITEMS }
