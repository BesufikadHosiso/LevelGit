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
      <ul className="mx-auto grid h-16 max-w-lg grid-cols-4 gap-1 px-2">
        {NAV_ITEMS.map(({ name, mobileLabel, path, icon: Icon, end }) => {
          const label = mobileLabel || name
          return (
            <li key={path}>
              <NavLink
                to={path}
                end={end}
                aria-label={name}
                title={name}
                className={({ isActive }) =>
                  `relative flex min-h-11 min-w-11 flex-col items-center justify-center gap-1 rounded-input px-1 py-2 text-[11px] font-medium transition-colors duration-150 ease-standard focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    isActive ? 'text-ink' : 'text-muted hover:text-ink'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span
                        className="absolute inset-x-4 top-1.5 h-0.5 rounded-full bg-accent"
                        aria-hidden="true"
                      />
                    )}
                    <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                    <span className="max-w-full truncate">{label}</span>
                  </>
                )}
              </NavLink>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export default MobileTabBar
