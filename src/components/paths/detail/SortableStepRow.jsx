import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical } from 'lucide-react'
import StepRow from './StepRow'

/** Connects one StepRow to dnd-kit; drag activation is limited to the handle. */
const SortableStepRow = ({ step, index, state, ...rowProps }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: step.id })

  const handleSlot = (
    <button
      ref={setActivatorNodeRef}
      type="button"
      {...attributes}
      {...listeners}
      aria-label={`Reorder step ${index + 1}: ${step.title}`}
      className="inline-flex h-11 w-11 cursor-grab touch-none items-center justify-center rounded-input text-faint transition-colors hover:bg-surface-2 hover:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:cursor-grabbing"
    >
      <GripVertical className="h-5 w-5" aria-hidden="true" />
    </button>
  )

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`${isDragging ? 'relative z-30' : ''} motion-reduce:!transition-none`}
    >
      <StepRow
        {...rowProps}
        step={step}
        index={index}
        state={isDragging ? 'dragging' : state}
        handleSlot={handleSlot}
      />
    </div>
  )
}

export default SortableStepRow
