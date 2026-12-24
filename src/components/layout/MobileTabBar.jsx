import { NavLink } from 'react-router-dom'
import { NAV_ITEMS } from './navItems'
import { useFocusImmersionState } from '../../app/FocusImmersionContext'

const MobileTabBar = () => {
  const { active, dimmed } = useFocusImmersionState()
  return (
    <nav
      aria-label="Primary"
      className={`fixed inset-x-0 bottom-0 z-50 border-t border-border bg-bg/95 backdrop-blur-md transition-opacity duration-500 motion-reduce:transition-none lg:hidden ${
        active && dimmed ? 'opacity-20 hover:opacity-100 focus-within:opacity-100' : 'opacity-100'
      }`}
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <ul className="mx-auto flex h-16 max-w-lg snap-x snap-mandatory overflow-x-auto px-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {NAV_ITEMS.map(({ name, mobileLabel, path, icon: Icon, end }) => {
          const label = mobileLabel || name
          return (
            <li key={path} className="flex flex-[0_0_25%] snap-start items-center justify-center">
              <NavLink
                to={path}
                end={end}
                aria-label={name}
                title={name}
                className={({ isActive }) =>
                  `relative flex min-h-11 w-full flex-col items-center justify-center gap-1 rounded-input px-1 py-2 text-[11px] font-medium transition-colors duration-150 ease-standard focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    isActive ? 'text-accent' : 'text-muted hover:text-ink'
                  }`
                }
              >
                <Icon
                  className="h-5 w-5"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span className="max-w-full truncate">{label}</span>
              </NavLink>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export default MobileTabBar
