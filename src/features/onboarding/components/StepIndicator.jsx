const STEPS = [
  { id: 1, label: 'Profile' },
  { id: 2, label: 'Skills' },
  { id: 3, label: 'Privacy' },
]

const StepIndicator = ({ currentStep = 1 }) => {
  const activeStep = Math.min(Math.max(Number(currentStep) || 1, 1), STEPS.length)
  const progress = (activeStep / STEPS.length) * 100

  return (
    <nav aria-label="Onboarding progress" className="w-full">
      <ol className="flex items-center justify-between gap-3">
        {STEPS.map((step) => {
          const isCurrent = step.id === activeStep
          const isComplete = step.id < activeStep

          return (
            <li
              key={step.id}
              aria-current={isCurrent ? 'step' : undefined}
              className={`text-sm font-medium transition-colors duration-150 ${
                isCurrent || isComplete ? 'text-ink' : 'text-muted'
              }`}
            >
              <span className="sr-only">Step {step.id}: </span>
              {step.label}
            </li>
          )
        })}
      </ol>
      <div
        className="mt-3 h-1 overflow-hidden rounded-full bg-surface-2"
        role="progressbar"
        aria-label="Onboarding progress"
        aria-valuemin={1}
        aria-valuemax={STEPS.length}
        aria-valuenow={activeStep}
        aria-valuetext={`Step ${activeStep} of ${STEPS.length}`}
      >
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-200 ease-standard motion-reduce:transition-none"
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="mt-2 text-xs text-muted" aria-live="polite">
        Step {activeStep} of {STEPS.length}
      </p>
    </nav>
  )
}

export default StepIndicator
