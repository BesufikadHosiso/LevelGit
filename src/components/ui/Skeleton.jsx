import { cn } from '../../lib/utils'

const Skeleton = ({ className = '' }) => {
  return (
    <div
      className={cn('rounded-input bg-surface-2 motion-safe:animate-pulse', className)}
      aria-hidden="true"
    />
  )
}

export default Skeleton
