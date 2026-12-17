import { Link } from 'react-router-dom'
import { Settings } from 'lucide-react'
import Brand from './Brand'
import ThemeToggle from '../ui/ThemeToggle'
import { buttonClasses } from '../../lib/buttonStyles'

const MobileTopBar = () => {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-bg/90 px-4 backdrop-blur lg:hidden">
      <Brand />
      <div className="flex items-center gap-2">
        <ThemeToggle className="h-9 w-9" />
        <Link
          to="/settings"
          aria-label="Settings"
          className={buttonClasses({ variant: 'secondary', size: 'icon', className: 'h-9 w-9' })}
        >
          <Settings className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
        </Link>
      </div>
    </header>
  )
}

export default MobileTopBar
