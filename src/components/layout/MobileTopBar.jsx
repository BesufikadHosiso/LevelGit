import Brand from './Brand'
import { Link } from 'react-router-dom'
import { Settings } from 'lucide-react'

const MobileTopBar = () => {
  return (
    <header className="sticky top-0 z-40 flex items-center justify-between border-b border-border/70 bg-bg/95 px-4 py-3 backdrop-blur-md lg:hidden">
      <Brand />
      <Link
        to="/settings"
        aria-label="Settings"
        className="inline-flex h-11 w-11 items-center justify-center rounded-full text-muted transition-colors duration-150 hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <Settings className="h-5 w-5" aria-hidden="true" />
      </Link>
    </header>
  )
}

export default MobileTopBar
