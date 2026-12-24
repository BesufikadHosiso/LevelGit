import { useState } from 'react'
import { ListChecks, Plus } from 'lucide-react'
import Button from '../../ui/Button'
import EmptyState from '../../ui/EmptyState'
import StepRow from './StepRow'
import StepDetails from './StepDetails'

/** Owns which single row is open; draws the progress line up to the last done step. */
const StepTimeline = ({
  steps,
  commits,
  savingStepId = null,
  onToggleStep,
  onLinkCommit,
  onEditStep,
  onDeleteStep,
  onOpenAdd,
  renderHandle,
  renderInsertBetween,
  renderStepMenu,
}) => {
  const [openStepId, setOpenStepId] = useState(null)
  const nextStep = steps.find((step) => !step.done) ?? null
  const lastDoneIndex = steps.reduce(
    (last, step, index) => (step.done ? index : last),
    -1,
  )
  const fillPercent =
    steps.length > 1 && lastDoneIndex >= 0
      ? (lastDoneIndex / (steps.length - 1)) * 100
      : lastDoneIndex >= 0
        ? 100
        : 0

  return (
    <section aria-labelledby="steps-heading" className="mt-10">
      <div className="flex items-center justify-between">
        <h2 id="steps-heading" className="text-sm font-medium text-muted">
          Steps
        </h2>
      </div>

      {steps.length === 0 ? (
        <EmptyState
          className="paths-enter-2 mt-4"
          icon={ListChecks}
          title="No steps yet"
          description="Add your first step to start making progress."
          action={<Button fullWidth onClick={onOpenAdd}>Add step</Button>}
        />
      ) : (
        <div className="relative mt-4" data-timeline-x="82px">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-7 bottom-7 left-[81px] w-[2px] bg-border-strong"
          >
            <div
              className="w-full bg-accent motion-safe:transition-[height] duration-500 ease-standard"
              style={{ height: `${fillPercent}%` }}
            />
          </div>

          <div role="list" aria-label="Path steps" className="space-y-2">
            {steps.map((step, index) => {
              const isOpen = openStepId === step.id
              const state = step.done
                ? 'done'
                : nextStep?.id === step.id
                  ? 'next'
                  : 'later'
              return (
                <div key={step.id} role="listitem">
                  {renderInsertBetween?.({ index })}
                  <StepRow
                    step={step}
                    index={index}
                    state={state}
                    isOpen={isOpen}
                    saving={savingStepId === step.id}
                    handleSlot={renderHandle?.(step, index)}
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
                  </StepRow>
                </div>
              )
            })}
          </div>

          {renderInsertBetween?.({ index: steps.length })}

          <div className="paths-enter-3 mt-5">
            <Button onClick={onOpenAdd}>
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
