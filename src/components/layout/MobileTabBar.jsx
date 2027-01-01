import { NavLink, useLocation } from 'react-router-dom'
import { BOTTOM_NAV_ITEMS, PROGRESS_ITEMS } from './navItems'

const MobileTabBar = () => {
  const { pathname } = useLocation()
  const progressPath = PROGRESS_ITEMS[0].path
  const activeProgressPath = PROGRESS_ITEMS.find((item) => pathname === item.path || pathname.startsWith(`${item.path}/`))?.path

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-border/50 bg-bg/90 backdrop-blur-xl lg:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <ul className="mx-auto flex h-[64px] max-w-lg items-center justify-around px-2">
        {BOTTOM_NAV_ITEMS.map(({ name, path, icon: Icon }) => {
          const isActive = name === 'Skills'
            ? Boolean(activeProgressPath)
            : pathname === path || pathname.startsWith(`${path}/`)
          const targetPath = name === 'Skills' ? (activeProgressPath || progressPath) : path

          return (
            <li key={path} className="flex min-w-0 flex-1 justify-center">
              <NavLink
                to={targetPath}
                className={() =>
                  `flex min-h-11 min-w-11 flex-col items-center justify-center gap-1 rounded-input px-2 py-1.5 transition-colors duration-150 ease-standard focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    isActive ? 'text-accent' : 'text-muted hover:text-ink'
                  }`
                }
              >
                <Icon
                  className="h-5 w-5 shrink-0"
                  strokeWidth={isActive ? 2.25 : 1.75}
                  aria-hidden="true"
                />
                <span className="text-[11px] font-medium leading-none tracking-tight">
                  {name === 'Skills' ? 'Progress' : name}
                </span>
              </NavLink>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export default MobileTabBar
