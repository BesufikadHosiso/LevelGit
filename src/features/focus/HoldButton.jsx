import { useEffect, useRef, useState } from 'react'
import { Square } from 'lucide-react'

/** Press-and-hold confirmation for finishing a focus session early. */
const HoldButton = ({ onConfirm, disabled, label, confirmLabel, className = '' }) => {
  const [holding, setHolding] = useState(false)
  const [progress, setProgress] = useState(0)
  const timerRef = useRef(null)
  const rafRef = useRef(null)
  const startRef = useRef(0)
  const doneRef = useRef(false)
  const DURATION = 900

  const clear = () => {
    window.clearTimeout(timerRef.current)
    window.cancelAnimationFrame(rafRef.current)
    timerRef.current = null
    rafRef.current = null
    startRef.current = 0
    setHolding(false)
    setProgress(0)
  }

  useEffect(() => () => clear(), [])

  const tick = (ts) => {
    const elapsed = ts - startRef.current
    const p = Math.min(1, elapsed / DURATION)
    setProgress(p)
    if (p < 1) {
      rafRef.current = window.requestAnimationFrame(tick)
    }
  }

  const start = (e) => {
    if (disabled || doneRef.current) return
    if (e.pointerType === 'mouse' && e.button !== 0) return
    e.currentTarget.setPointerCapture?.(e.pointerId)
    startRef.current = e.timeStamp || 0
    doneRef.current = false
    setHolding(true)
    setProgress(0)
    rafRef.current = window.requestAnimationFrame((ts) => {
      if (!startRef.current) startRef.current = ts
      startRef.current = ts
      tick(ts)
    })
    timerRef.current = window.setTimeout(() => {
      doneRef.current = true
      setProgress(1)
      clear()
      onConfirm()
    }, DURATION)
  }

  const cancel = () => {
    if (doneRef.current) return
    clear()
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onPointerDown={start}
      onPointerUp={cancel}
      onPointerLeave={cancel}
      onPointerCancel={cancel}
      onKeyDown={(e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault()
          onConfirm({ keyboard: true })
        }
      }}
      onBlur={cancel}
      onContextMenu={(e) => e.preventDefault()}
      className={`relative inline-flex min-h-11 select-none items-center justify-center gap-2 overflow-hidden rounded-input border border-border-strong bg-surface px-4 py-2.5 text-sm font-medium text-ink transition-[background-color,border-color,transform] duration-150 ease-standard hover:bg-surface-2 motion-safe:active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-40 ${className}`}
      aria-label={label}
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 bg-ink/8"
        style={{ width: `${progress * 100}%`, transition: holding ? 'none' : 'width 150ms ease' }}
      />
      <Square className="relative h-4 w-4" aria-hidden="true" />
      <span className="relative">{holding ? confirmLabel : label}</span>
    </button>
  )
}

export default HoldButton
