import { NavLink, useLocation } from 'react-router-dom'
import { NAV_ITEMS, PROGRESS_ITEMS } from './navItems'
import Brand from './Brand'
import { cn } from '../../lib/utils'

const SideRail = () => {
  const { pathname } = useLocation()
  const progressPath = PROGRESS_ITEMS[0].path

  return (
    <div className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-border bg-bg px-4 py-6 lg:flex">
      <div className="px-2">
        <Brand />
      </div>

      <nav aria-label="Main navigation" className="mt-8 flex-1">
        <ul className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const isProgress = item.name === 'Progress'
            const isActive = isProgress 
              ? PROGRESS_ITEMS.some((p) => pathname.startsWith(p.path))
              : pathname === item.path
            const targetPath = isProgress ? progressPath : item.path
            return (
              <li key={item.path}>
                <NavLink
                  to={targetPath}
                  className={() =>
                    cn(
                      'group relative flex min-h-11 items-center gap-3 rounded-input px-3 text-sm font-medium transition-colors duration-150 ease-standard focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                      isActive
                        ? 'border border-border bg-surface text-ink'
                        : 'border border-transparent text-muted hover:bg-surface-2 hover:text-ink',
                    )
                  }
                >
                  {() => (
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
    </div>
  )
}

export default SideRail
