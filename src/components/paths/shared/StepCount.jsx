/** "3 of 11 steps" label used by cards and the detail header. */
const StepCount = ({ done, total, className = '' }) => (
  <span className={`text-sm tabular-nums text-muted ${className}`}>
    {done} of {total} {total === 1 ? 'step' : 'steps'}
  </span>
)

export default StepCount
