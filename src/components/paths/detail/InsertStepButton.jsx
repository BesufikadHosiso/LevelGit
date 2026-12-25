import { Plus } from 'lucide-react'

/** Always-visible "+" on the timeline to insert a step at a specific place. */
const InsertStepButton = ({ positionNumber, onClick }) => (
  <div className="flex h-11 items-center pl-[60px]">
    <button
      type="button"
      onClick={onClick}
      aria-label={`Add step at position ${positionNumber}`}
      className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:bg-accent-soft hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <span className="grid h-6 w-6 place-items-center rounded-full border border-border-strong bg-surface">
        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
      </span>
    </button>
  </div>
)

export default InsertStepButton
