import { useMemo, useState } from 'react'
import {
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { ListChecks, Plus } from 'lucide-react'
import Button from '../../ui/Button'
import EmptyState from '../../ui/EmptyState'
import { displayStepNumber, stepIds } from '../../../features/paths/stepOrder'
import InsertStepButton from './InsertStepButton'
import SortableStepRow from './SortableStepRow'
import StepDetails from './StepDetails'

/** Owns which single row is open, the timeline line, and drag/insert placement. */
const StepTimeline = ({
  steps,
  commits,
  savingStepId = null,
  onToggleStep,
  onLinkCommit,
  onEditStep,
  onDeleteStep,
  onInsertAt,
  onReorder,
  renderStepMenu,
}) => {
  const [openStepId, setOpenStepId] = useState(null)
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const nextStep = steps.find((step) => !step.done) ?? null
  const lastDoneIndex = steps.reduce((last, step, index) => (step.done ? index : last), -1)
  const fillPercent =
    steps.length > 1 && lastDoneIndex >= 0
      ? (lastDoneIndex / (steps.length - 1)) * 100
      : lastDoneIndex >= 0
        ? 100
        : 0

  const announcements = useMemo(() => {
    const describe = (id) => {
      const index = steps.findIndex((step) => step.id === id)
      if (index === -1) return ''
      return `step ${displayStepNumber(index)}: ${steps[index].title}`
    }
    return {
      onDragStart: ({ active }) => `Picked up ${describe(active.id)}.`,
      onDragOver: ({ active, over }) =>
        over && over.id !== active.id
          ? `${describe(active.id)} moved to position ${displayStepNumber(steps.findIndex((s) => s.id === over.id))}.`
          : `${describe(active.id)} is in position ${displayStepNumber(steps.findIndex((s) => s.id === active.id))}.`,
      onDragEnd: ({ active, over }) =>
        over && over.id !== active.id
          ? `${describe(active.id)} dropped at position ${displayStepNumber(steps.findIndex((s) => s.id === over.id))}.`
          : `${describe(active.id)} returned to its original position.`,
      onDragCancel: ({ active }) => `Reordering cancelled. ${describe(active.id)} returned.`,
    }
  }, [steps])

  const handleDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return
    const oldIndex = steps.findIndex((step) => step.id === active.id)
    const newIndex = steps.findIndex((step) => step.id === over.id)
    if (oldIndex === -1 || newIndex === -1) return
    const orderedIds = arrayMove(stepIds(steps), oldIndex, newIndex)
    if (orderedIds.every((id, index) => id === steps[index].id)) return
    onReorder({ type: 'set', orderedIds }, newIndex)
  }

  return (
    <section aria-labelledby="steps-heading" className="mt-10">
      <h2 id="steps-heading" className="text-sm font-medium text-muted">
        Steps
      </h2>

      {steps.length === 0 ? (
        <EmptyState
          className="paths-enter-2 mt-4"
          icon={ListChecks}
          title="No steps yet"
          description="Add your first step to start making progress."
          action={<Button fullWidth onClick={() => onInsertAt(0)}>Add step</Button>}
        />
      ) : (
        <div className="relative mt-4">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-7 bottom-7 left-[81px] w-[2px] bg-border-strong"
          >
            <div
              className="w-full bg-accent motion-safe:transition-[height] duration-500 ease-standard"
              style={{ height: `${fillPercent}%` }}
            />
          </div>

          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            accessibility={{ announcements }}
            autoScroll={{ enabled: true, threshold: { x: 0, y: 0.2 } }}
            onDragEnd={handleDragEnd}
          >
            <SortableContext items={stepIds(steps)} strategy={verticalListSortingStrategy}>
              <div role="list" aria-label="Path steps" className="space-y-1">
                {steps.map((step, index) => {
                  const isOpen = openStepId === step.id
                  const state = step.done
                    ? 'done'
                    : nextStep?.id === step.id
                      ? 'next'
                      : 'later'
                  return (
                    <div key={step.id} role="listitem">
                      <InsertStepButton
                        positionNumber={displayStepNumber(index)}
                        onClick={() => onInsertAt(index)}
                      />
                      <SortableStepRow
                        step={step}
                        index={index}
                        state={state}
                        isOpen={isOpen}
                        saving={savingStepId === step.id}
                        onToggle={() => onToggleStep(step)}
                        onOpen={() => setOpenStepId(isOpen ? null : step.id)}
                      >
                        <StepDetails
                          step={step}
                          commits={commits}
                          saving={savingStepId === step.id}
                          menuItems={renderStepMenu?.(step, index) ?? []}
                          onLinkCommit={onLinkCommit}
                          onEdit={onEditStep}
                          onDelete={onDeleteStep}
                        />
                      </SortableStepRow>
                    </div>
                  )
                })}
              </div>
            </SortableContext>
          </DndContext>

          <InsertStepButton
            positionNumber={displayStepNumber(steps.length)}
            onClick={() => onInsertAt(steps.length)}
          />

          <div className="paths-enter-3 mt-5">
            <Button onClick={() => onInsertAt(steps.length)}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add step
            </Button>
          </div>
        </div>
      )}
    </section>
  )
}

export default StepTimeline
