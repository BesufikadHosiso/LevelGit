import { useEffect, useState } from 'react'
import { cn } from '../../lib/utils'

export const SHOW_DELAY_MS = 200

/*
 * Shared loading screen: a 48px thin ring with a faint track and one rounded
 * accent arc, plus one short muted message. Hidden until `delayMs` elapses so
 * quick requests never flash a spinner. Use `fullScreen` only on first app load;
 * content-level loads keep the app header/nav visible.
 */
export function LoadingScreen({
  label = 'Almost there.',
  fullScreen = false,
  delayMs = SHOW_DELAY_MS,
  className = '',
}) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const id = window.setTimeout(() => setVisible(true), delayMs)
    return () => window.clearTimeout(id)
  }, [delayMs])

  const inner = visible ? (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'loading-fade-in flex flex-col items-center justify-center gap-4 text-center',
        className,
      )}
    >
      <svg className="loading-ring h-12 w-12" viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r="21" fill="none" stroke="var(--border-strong)" strokeWidth="2" />
        <circle
          cx="24"
          cy="24"
          r="21"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="44 132"
          className="loading-ring-arc"
        />
      </svg>
      <p className="text-sm text-muted">{label}</p>
    </div>
  ) : null

  if (fullScreen) {
    return <div className="flex min-h-dvh items-center justify-center bg-bg px-6">{inner}</div>
  }

  return <div className="flex min-h-[12rem] items-center justify-center py-8">{inner}</div>
}

export { LoadingError } from './LoadingError'


