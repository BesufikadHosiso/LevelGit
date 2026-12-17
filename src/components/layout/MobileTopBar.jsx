import { Link } from 'react-router-dom'
import { Settings } from 'lucide-react'
import Brand from './Brand'
import ThemeToggle from '../ui/ThemeToggle'
import { buttonClasses } from '../../lib/buttonStyles'

const MobileTopBar = () => {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border bg-bg/85 px-4 backdrop-blur-xl lg:hidden">
      <Brand />
      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
        <ThemeToggle />
        <Link
          to="/settings"
          aria-label="Settings"
          className={buttonClasses({ variant: 'secondary', size: 'icon' })}
        >
          <Settings className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
        </Link>
      </div>
    </header>
  )
}

export default MobileTopBar
