import { Link } from 'react-router-dom'
import { cn } from '../../lib/utils'

const Brand = ({ className = '', to = '/' }) => {
  return (
    <Link
      to={to}
      aria-label="LevelGit home"
      className={cn(
        'inline-flex min-h-11 shrink-0 items-center rounded-input focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
        className,
      )}
    >
      <span className="font-display text-2xl leading-none font-semibold tracking-[-0.03em] text-ink">
        LevelGit
      </span>
    </Link>
  )
}

export default Brand
