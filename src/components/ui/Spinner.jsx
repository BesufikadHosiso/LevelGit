import { Loader2 } from 'lucide-react'
import { cn } from '../../lib/utils'

const Spinner = ({ className = '', label = 'Loading' }) => {
  return (
    <span role="status" className="inline-flex items-center justify-center">
      <Loader2
        className={cn('h-5 w-5 motion-safe:animate-spin text-muted', className)}
        aria-hidden="true"
      />
      <span className="sr-only">{label}</span>
    </span>
  )
}

export default Spinner
