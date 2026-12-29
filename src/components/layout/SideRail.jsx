import { NavLink, useLocation } from 'react-router-dom'
import { DESKTOP_NAV_ITEMS } from './navItems'
import Brand from './Brand'
import { cn } from '../../lib/utils'

const SideRail = () => {
  const { pathname } = useLocation()

  return (
    <div className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-border bg-bg px-4 py-6 lg:flex">
      <div className="px-2">
        <Brand />
      </div>

      <nav aria-label="Main navigation" className="mt-8 flex-1">
        <ul className="space-y-1.5">
          {DESKTOP_NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive =
              pathname === item.path || (item.name === 'Skills' && pathname.startsWith('/skills'))
            return (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  className={() =>
                    cn(
                      'group relative flex min-h-11 items-center gap-3 rounded-input px-3 py-2 text-sm font-medium transition-colors duration-150 ease-standard focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                      isActive
                        ? 'border border-border bg-surface text-ink shadow-[inset_0_0_0_1px_rgba(255,255,255,0)]'
                        : 'border border-transparent text-muted hover:bg-surface-2 hover:text-ink',
                    )
                  }
                >
                  {() => (
                    <>
                      {isActive && (
                        <span
                          className="absolute top-2 bottom-2 left-0 w-[3px] rounded-full bg-accent"
                          aria-hidden="true"
                        />
                      )}
                      <Icon
                        className={cn(
                          'h-5 w-5 shrink-0 transition-colors duration-150',
                          isActive ? 'text-accent' : 'text-muted group-hover:text-ink',
                        )}
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      <span className="min-w-0 truncate">{item.name}</span>
                    </>
                  )}
                </NavLink>
              </li>
            )
          })}
        </ul>
      </nav>
    </div>
  )
}

export default SideRail
