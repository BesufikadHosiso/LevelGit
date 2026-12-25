import { NavLink, useLocation } from 'react-router-dom'
import { BOTTOM_NAV_ITEMS, PROGRESS_ITEMS } from './navItems'

const MobileTabBar = () => {
  const { pathname } = useLocation()
  const isProgressActive = PROGRESS_ITEMS.some((item) => pathname.startsWith(item.path))
  const progressPath = PROGRESS_ITEMS[0].path

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-border/50 bg-bg/80 backdrop-blur-xl lg:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <ul className="mx-auto flex h-[60px] max-w-lg items-center justify-around px-2">
        {BOTTOM_NAV_ITEMS.map(({ name, path, icon: Icon }) => {
          const isActive = pathname === path || (name === 'Skills' && pathname.startsWith('/skills'))
          const targetPath = name === 'Skills' ? progressPath : path
          
          return (
            <li key={path}>
              <NavLink
                to={targetPath}
                className={() =>
                  `flex flex-col items-center justify-center gap-1 transition-all duration-300 ${
                    isActive ? 'text-accent' : 'text-muted/70 hover:text-ink'
                  }`
                }
              >
                <Icon
                  className="h-5 w-5"
                  strokeWidth={isActive ? 2.5 : 2}
                  aria-hidden="true"
                />
                <span className="text-[10px] font-medium tracking-tight">{name === 'Skills' ? 'Progress' : name}</span>
              </NavLink>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export default MobileTabBar
