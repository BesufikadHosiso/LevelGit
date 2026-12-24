import { Check } from 'lucide-react'

const SIZES = {
  xs: { box: 'h-7 w-7', stroke: 7, text: 'text-[10px]', icon: 'h-4 w-4' },
  sm: { box: 'h-12 w-12', stroke: 3.5, text: 'text-sm', icon: 'h-5 w-5' },
  lg: { box: 'h-24 w-24', stroke: 5, text: 'text-xl', icon: 'h-8 w-8' },
  xl: { box: 'h-28 w-28', stroke: 5, text: 'text-xl', icon: 'h-9 w-9' },
}

/** Determinate ring used by path cards, the focal card, and the detail header. */
const ProgressRing = ({
  done = 0,
  total = 0,
  percent = 0,
  completed = false,
  size = 'sm',
  showValue = true,
  label,
  className = '',
}) => {
  const config = SIZES[size] ?? SIZES.sm
  const value = completed ? 100 : Math.max(0, Math.min(100, Math.round(percent)))
  const accessibleLabel = label || `${done} of ${total} steps done`
  const radius = 44

  return (
    <div
      role="progressbar"
      aria-label={accessibleLabel}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      aria-valuetext={accessibleLabel}
      className={`relative inline-grid shrink-0 place-items-center rounded-full ${config.box} ${className}`}
    >
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 h-full w-full -rotate-90"
        aria-hidden="true"
      >
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="var(--border-strong)"
          strokeWidth={config.stroke}
        />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke={completed ? 'var(--moss)' : 'var(--accent)'}
          strokeWidth={config.stroke}
          strokeLinecap="round"
          pathLength="100"
          strokeDasharray="100"
          strokeDashoffset={100 - value}
          className="motion-safe:transition-[stroke-dashoffset,stroke] duration-500 ease-standard"
        />
      </svg>
      {completed ? (
        <Check
          className={`relative text-moss ${config.icon}`}
          strokeWidth={2.25}
          aria-hidden="true"
        />
      ) : showValue ? (
        <span
          className={`relative font-mono font-medium tabular-nums text-ink ${config.text}`}
          aria-hidden="true"
        >
          {value}%
        </span>
      ) : null}
    </div>
  )
}

export default ProgressRing
