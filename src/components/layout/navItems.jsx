import {
  GitCommitHorizontal,
  LayoutDashboard,
  Route,
  Settings,
  Sparkles,
  Timer,
} from 'lucide-react'

const NAV_ITEMS = [
  { name: 'Today', mobileLabel: 'Today', path: '/today', icon: LayoutDashboard },
  { name: 'Commits', mobileLabel: 'Commits', path: '/commits', icon: GitCommitHorizontal },
  { name: 'Focus', mobileLabel: 'Focus', path: '/focus', icon: Timer },
  { name: 'Paths', mobileLabel: 'Paths', path: '/paths', icon: Route },
  { name: 'Progress', mobileLabel: 'Progress', path: '/skills', icon: Sparkles },
  { name: 'Settings', mobileLabel: 'Settings', path: '/settings', icon: Settings },
]

const PROGRESS_ITEMS = [
  { name: 'Skills', path: '/skills' },
  { name: 'Stats', path: '/stats' },
  { name: 'Wrapped', path: '/wrapped' },
]

const BOTTOM_NAV_ITEMS = NAV_ITEMS.filter(item => item.name !== 'Settings')

export { NAV_ITEMS, BOTTOM_NAV_ITEMS, PROGRESS_ITEMS }
