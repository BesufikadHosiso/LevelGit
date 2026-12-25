import Brand from './Brand'
import { Link } from 'react-router-dom'
import { Settings } from 'lucide-react'

const MobileTopBar = () => {
  return (
    <header className="sticky top-0 z-40 flex items-center justify-between border-b border-border/70 bg-bg/95 px-4 py-3 backdrop-blur-md lg:hidden">
      <Brand />
      <Link to="/settings" aria-label="Settings" className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-surface-2">
        <Settings className="h-5 w-5 text-muted" />
      </Link>
    </header>
  )
}

export default MobileTopBar
