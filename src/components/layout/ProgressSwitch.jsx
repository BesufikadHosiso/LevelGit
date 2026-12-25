import { NavLink } from 'react-router-dom'
import { PROGRESS_ITEMS } from './navItems'
import { cn } from '../../lib/utils'

const ProgressSwitch = () => {
  return (
    <div className="flex w-full rounded-xl bg-surface p-1">
      {PROGRESS_ITEMS.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          className={({ isActive }) =>
            cn(
              'flex flex-1 items-center justify-center rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200',
              isActive ? 'bg-bg text-ink shadow-sm' : 'text-muted hover:text-ink'
            )
          }
        >
          {item.name}
        </NavLink>
      ))}
    </div>
  )
}

export default ProgressSwitch