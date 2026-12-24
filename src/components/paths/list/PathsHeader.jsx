import { Compass, Plus } from 'lucide-react'
import Button from '../../ui/Button'

/** Page heading plus the two visible header actions (stacked on phones). */
const PathsHeader = ({ showActions, onExplore, onCreate }) => (
  <header className="paths-enter flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
    <div className="min-w-0">
      <h1 className="font-display text-[2rem] leading-tight font-semibold tracking-tight text-ink">
        Paths
      </h1>
      <p className="mt-2 max-w-xl text-base leading-relaxed text-muted">
        One step at a time. Pick up where you left off or start something new.
      </p>
    </div>
    {showActions && (
      <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
        <Button variant="secondary" fullWidth onClick={onExplore} className="sm:w-auto">
          <Compass className="h-4 w-4" aria-hidden="true" />
          Explore paths
        </Button>
        <Button fullWidth onClick={onCreate} className="sm:w-auto">
          <Plus className="h-4 w-4" aria-hidden="true" />
          Create path
        </Button>
      </div>
    )}
  </header>
)

export default PathsHeader
