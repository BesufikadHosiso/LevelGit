import { useEffect, useState } from 'react'
import { cn } from '../../lib/utils'

export const SHOW_DELAY_MS = 200

/**
 * Shared loading overlay: a 48px thin ring with a faint track and one rounded
 * accent arc, plus one short muted message. Covers the whole viewport (including
 * header and sidebars) with a lightly translucent theme background. Hidden until
 * `delayMs` elapses so quick requests never flash a spinner.
 */
export function LoadingScreen({
  label = 'Almost there.',
  delayMs = SHOW_DELAY_MS,
  className = '',
}) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const id = window.setTimeout(() => setVisible(true), delayMs)
    return () => window.clearTimeout(id)
  }, [delayMs])

  if (!visible) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'loading-fade-in pointer-events-none fixed inset-0 z-[80] flex items-center justify-center bg-bg/85 px-6 backdrop-blur-[2px]',
        className,
      )}
    >
      <div className="flex flex-col items-center justify-center gap-4 text-center">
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
    </div>
  )
}

export default LoadingScreen
