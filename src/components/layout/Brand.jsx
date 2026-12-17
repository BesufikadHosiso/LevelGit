import { Link } from 'react-router-dom'
import { GitCommitHorizontal } from 'lucide-react'
import { cn } from '../../lib/utils'

const Brand = ({ className = '', to = '/' }) => {
  return (
    <Link
      to={to}
      aria-label="LevelGit home"
      className={cn(
        'inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-input focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
        className,
      )}
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-input bg-surface-2 text-accent">
        <GitCommitHorizontal className="h-[18px] w-[18px]" aria-hidden="true" />
      </span>
      <span className="font-display text-2xl leading-none tracking-tight text-ink">LevelGit</span>
    </Link>
  )
}

export default Brand
