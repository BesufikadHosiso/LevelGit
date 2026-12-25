import { NavLink, useLocation } from 'react-router-dom'
import { NAV_ITEMS, PROGRESS_ITEMS } from './navItems'

const MobileTabBar = () => {
  const { pathname } = useLocation()
  const isProgressActive = PROGRESS_ITEMS.some((item) => pathname.startsWith(item.path))
  const progressPath = PROGRESS_ITEMS[0].path

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-bg/95 backdrop-blur-md lg:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <ul className="mx-auto flex h-16 max-w-lg items-center px-1">
        {NAV_ITEMS.map(({ name, mobileLabel, path, icon: Icon }) => {
          const label = mobileLabel || name
          const isProgress = name === 'Progress'
          const isActive = isProgress ? isProgressActive : pathname === path
          const targetPath = isProgress ? progressPath : path
          
          return (
            <li key={path} className="flex-1">
              <NavLink
                to={targetPath}
                className={() =>
                  `relative flex h-full w-full flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors duration-150 ease-standard focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    isActive ? 'text-accent' : 'text-muted hover:text-ink'
                  }`
                }
              >
                {isActive && (
                  <span
                    className="absolute top-2 h-7 w-14 rounded-full bg-accent/10"
                    aria-hidden="true"
                  />
                )}
                <Icon
                  className="relative z-10 h-5 w-5"
                  strokeWidth={isActive ? 2.5 : 1.75}
                  aria-hidden="true"
                />
                <span className={`relative z-10 max-w-full truncate ${isActive ? 'font-semibold' : 'font-medium'}`}>{label}</span>
              </NavLink>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export default MobileTabBar
