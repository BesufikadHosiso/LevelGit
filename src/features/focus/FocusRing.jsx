import { useId } from 'react'
import { formatClock } from '../../lib/focusTimer'

const SIZE = 320
const STROKE = 6
const R = (SIZE - STROKE) / 2
const C = 2 * Math.PI * R

const FocusRing = ({ remainingMs, totalMs, running, paused, lastFive }) => {
  const id = useId()
  const safeTotal = Math.max(1, totalMs || 1)
  const safeRemaining = Math.max(0, Math.min(safeTotal, remainingMs || 0))
  const progress = safeRemaining / safeTotal
  const offset = C * (1 - progress)
  const timeLabel = formatClock(safeRemaining)

  return (
    <div
      className={`relative mx-auto aspect-square w-[min(78vw,52dvh,420px)] max-w-full ${lastFive && running ? 'motion-safe:animate-[pulse-soft_3s_ease-in-out_infinite]' : ''}`}
    >
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`${id}-grad`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--accent)" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.65" />
          </linearGradient>
        </defs>
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={R}
          fill="none"
          stroke="var(--border)"
          strokeWidth={STROKE}
        />
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={R}
          fill="none"
          stroke={`url(#${id}-grad)`}
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
          style={{ transition: 'stroke-dashoffset 1s linear, opacity 400ms ease' }}
          opacity={paused ? 0.35 : 1}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
        <div
          className={`font-mono font-medium leading-none tracking-tight tabular-nums transition-[color,opacity] duration-300 ${
            paused ? 'text-muted' : 'text-ink'
          }`}
          style={{ fontSize: 'clamp(2.75rem, 10vw, 5.5rem)' }}
        >
          <span aria-hidden="true">{timeLabel}</span>
        </div>
        <p role="status" aria-live="polite" aria-atomic="true" className="sr-only">
          {paused ? `Paused. ${timeLabel} remaining.` : `${timeLabel} remaining.`}
        </p>
        {paused && (
          <p className="mt-4 text-sm font-medium tracking-wide text-muted">Paused</p>
        )}
      </div>
    </div>
  )
}

export default FocusRing
