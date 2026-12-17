import { cn } from '../../lib/utils'

const Skeleton = ({ className = '' }) => {
  return (
    <div
      className={cn('animate-pulse rounded-input bg-surface-2', className)}
      aria-hidden="true"
    />
  )
}

export default Skeleton
