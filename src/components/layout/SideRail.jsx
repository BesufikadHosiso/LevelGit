import { NavLink } from 'react-router-dom'
import { LogOut, Settings } from 'lucide-react'
import { NAV_ITEMS } from './navItems'
import Brand from './Brand'
import ThemeToggle from '../ui/ThemeToggle'
import { cn } from '../../lib/utils'
import { useAuth } from '../../app/useAuth'

const SideRail = () => {
  const { profile, signOut } = useAuth()
  const displayName = profile?.display_name || (profile?.username ? `@${profile.username}` : 'Developer')

  return (
    <aside
      aria-label="Main navigation"
      className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-border bg-bg px-4 py-6 lg:flex"
    >
      <div className="px-2">
        <Brand />
      </div>

      <p className="mt-8 mb-2 px-3 text-xs font-medium text-muted">Workspace</p>
      <nav className="flex-1">
        <ul className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  className={({ isActive }) =>
                    cn(
                      'group relative flex min-h-11 items-center gap-3 rounded-input px-3 text-sm font-medium transition-colors duration-150 ease-standard focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                      isActive
                        ? 'border border-border bg-surface text-ink'
                        : 'border border-transparent text-muted hover:bg-surface-2 hover:text-ink',
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <span
                          className="absolute top-2.5 bottom-2.5 left-0 w-[3px] rounded-full bg-accent"
                          aria-hidden="true"
                        />
                      )}
                      <Icon
                        className={cn(
                          'h-[18px] w-[18px] shrink-0',
                          isActive ? 'text-accent' : 'text-muted group-hover:text-ink',
                        )}
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      <span>{item.name}</span>
                    </>
                  )}
                </NavLink>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="mt-6 space-y-3 border-t border-border pt-4">
        <div className="flex items-center justify-between gap-2 rounded-input border border-border bg-surface px-3 py-1.5">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-ink">{displayName}</p>
            {profile?.username && (
              <p className="truncate font-mono text-xs text-muted">@{profile.username}</p>
            )}
          </div>
          <button
            type="button"
            onClick={signOut}
            aria-label="Sign out"
            title="Sign out"
            className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-input text-muted transition-colors duration-150 hover:bg-surface-2 hover:text-danger focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <NavLink
          to="/settings"
          className={({ isActive }) =>
            cn(
              'flex min-h-11 items-center gap-3 rounded-input px-3 text-sm font-medium transition-colors duration-150 ease-standard focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
              isActive
                ? 'border border-border bg-surface text-ink'
                : 'border border-transparent text-muted hover:bg-surface-2 hover:text-ink',
            )
          }
        >
          {({ isActive }) => (
            <>
              <Settings
                className={cn('h-[18px] w-[18px] shrink-0', isActive ? 'text-accent' : 'text-muted')}
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>Settings</span>
            </>
          )}
        </NavLink>

        <div className="flex items-center justify-between gap-2 px-1">
          <div className="min-w-0">
            <p className="text-sm font-medium text-ink">Appearance</p>
            <p className="mt-0.5 text-xs text-muted">Paper &amp; ink</p>
          </div>
          <ThemeToggle />
        </div>
      </div>
    </aside>
  )
}

export default SideRail
