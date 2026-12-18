import { NavLink } from 'react-router-dom'
import { Settings } from 'lucide-react'
import { NAV_ITEMS } from './navItems'
import { cn } from '../../lib/utils'

const tabClassName = ({ isActive }) =>
  cn(
    'flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-input px-2 py-1.5 text-xs font-medium transition-colors duration-150 ease-standard focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
    isActive ? 'text-accent' : 'text-muted hover:text-ink',
  )

const MobileTabBar = () => {
  return (
    <div className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-border bg-bg/95 backdrop-blur-xl lg:hidden">
      <nav aria-label="Mobile navigation" className="no-scrollbar overflow-x-auto">
        <ul className="flex items-center gap-1 px-2 pt-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <li key={item.path} className="min-w-[62px] flex-1">
                <NavLink to={item.path} className={tabClassName}>
                  <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                  <span>{item.mobileLabel}</span>
                </NavLink>
              </li>
            )
          })}
          <li className="min-w-[62px] flex-1">
            <NavLink to="/settings" className={tabClassName}>
              <Settings className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              <span>Settings</span>
            </NavLink>
          </li>
        </ul>
      </nav>
    </div>
  )
}

export default MobileTabBar
