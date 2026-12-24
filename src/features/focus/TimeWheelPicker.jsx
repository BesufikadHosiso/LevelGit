import { useEffect, useMemo, useRef } from 'react'
import { FOCUS_MAX_TOTAL_MS, splitTotalMs, totalMsFromParts } from '../../lib/focusTimer'

const ITEM_H = 44
const VISIBLE = 5
const PAD = Math.floor(VISIBLE / 2)

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n))
}

function buildOptions(max, { step = 1, disabledFrom = null } = {}) {
  const out = []
  for (let i = 0; i <= max; i += step) {
    out.push({
      value: i,
      disabled: disabledFrom != null ? i >= disabledFrom : false,
    })
  }
  return out
}

function WheelColumn({ label, value, options, onChange }) {
  const ref = useRef(null)
  const scrollTimer = useRef(null)
  const lastValueRef = useRef(value)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const index = Math.max(0, options.findIndex((o) => o.value === value))
    const top = index * ITEM_H
    // Only force scroll when value changed externally (not during user scroll).
    if (Math.abs(el.scrollTop - top) > ITEM_H / 2) {
      el.scrollTo({ top, behavior: 'auto' })
    }
    lastValueRef.current = value
  }, [value, options])

  const commitIndex = (index) => {
    const option = options[clamp(index, 0, options.length - 1)]
    if (!option || option.disabled) return
    if (option.value !== lastValueRef.current) {
      lastValueRef.current = option.value
      onChange(option.value)
    }
  }

  const handleScroll = () => {
    const el = ref.current
    if (!el) return
    window.clearTimeout(scrollTimer.current)
    scrollTimer.current = window.setTimeout(() => {
      const index = Math.round(el.scrollTop / ITEM_H)
      commitIndex(index)
      // snap to exact position
      const snapped = clamp(index, 0, options.length - 1) * ITEM_H
      if (Math.abs(el.scrollTop - snapped) > 1) {
        el.scrollTo({ top: snapped, behavior: 'smooth' })
      }
    }, 80)
  }

  const typeBufferRef = useRef('')
  const typeTimerRef = useRef(null)

  const handleKeyDown = (e) => {
    const currentIndex = Math.max(0, options.findIndex((o) => o.value === value))
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      for (let i = currentIndex - 1; i >= 0; i--) {
        if (!options[i].disabled) { commitIndex(i); return }
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      for (let i = currentIndex + 1; i < options.length; i++) {
        if (!options[i].disabled) { commitIndex(i); return }
      }
    } else if (e.key === 'Home') {
      e.preventDefault()
      commitIndex(0)
    } else if (e.key === 'End') {
      e.preventDefault()
      for (let i = options.length - 1; i >= 0; i--) {
        if (!options[i].disabled) { commitIndex(i); return }
      }
    } else if (/^[0-9]$/.test(e.key)) {
      e.preventDefault()
      window.clearTimeout(typeTimerRef.current)
      typeBufferRef.current = (typeBufferRef.current + e.key).slice(-2)
      const num = Number(typeBufferRef.current)
      const match = options.find((o) => o.value === num && !o.disabled)
      if (match) {
        const index = options.findIndex((o) => o.value === match.value)
        commitIndex(index)
        const el = ref.current
        if (el) el.scrollTo({ top: index * ITEM_H, behavior: 'smooth' })
      }
      typeTimerRef.current = window.setTimeout(() => { typeBufferRef.current = '' }, 700)
    }
  }

  return (
    <div className="min-w-0 flex-1">
      <div className="mb-2 text-center text-[11px] font-medium tracking-wide text-muted">
        {label}
      </div>
      <div className="relative mx-auto" style={{ height: ITEM_H * VISIBLE }}>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 z-10 rounded-[10px] border border-border-strong bg-surface-2/35"
          style={{ top: ITEM_H * PAD, height: ITEM_H }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-10"
          style={{ height: ITEM_H * PAD, background: 'linear-gradient(to bottom, var(--bg), transparent)' }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10"
          style={{ height: ITEM_H * PAD, background: 'linear-gradient(to top, var(--bg), transparent)' }}
        />
        <div
          ref={ref}
          role="listbox"
          aria-label={label}
          tabIndex={0}
          onScroll={handleScroll}
          onKeyDown={handleKeyDown}
          className="h-full overflow-y-auto overscroll-y-auto scroll-smooth px-1 py-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={{ scrollSnapType: 'y mandatory' }}
        >
          <div style={{ height: ITEM_H * PAD }} aria-hidden="true" />
          {options.map((option) => {
            const selected = option.value === value
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={selected}
                aria-disabled={option.disabled || undefined}
                disabled={option.disabled}
                onClick={() => {
                  if (option.disabled) return
                  onChange(option.value)
                  const el = ref.current
                  if (el) {
                    const index = options.findIndex((o) => o.value === option.value)
                    el.scrollTo({ top: index * ITEM_H, behavior: 'smooth' })
                  }
                }}
                className={`flex w-full items-center justify-center font-mono text-[1.75rem] leading-none tabular-nums transition-[color,opacity,transform] duration-150 motion-reduce:transition-none ${
                  selected
                    ? 'text-ink'
                    : option.disabled
                      ? 'text-faint/35'
                      : 'text-muted/55 hover:text-ink'
                }`}
                style={{ height: ITEM_H, scrollSnapAlign: 'center' }}
              >
                {String(option.value).padStart(2, '0')}
              </button>
            )
          })}
          <div style={{ height: ITEM_H * PAD }} aria-hidden="true" />
        </div>
      </div>
    </div>
  )
}

const TimeWheelPicker = ({ totalMs, onChange }) => {
  const { hours, minutes, seconds } = useMemo(() => splitTotalMs(totalMs), [totalMs])

  const hourOptions = useMemo(() => buildOptions(4), [])
  const minuteOptions = useMemo(() => buildOptions(59, { disabledFrom: hours >= 4 ? 1 : null }), [hours])
  const secondOptions = useMemo(() => buildOptions(59, { disabledFrom: hours >= 4 ? 1 : null }), [hours])

  const update = (next) => {
    let nextMs = totalMsFromParts(next)
    if (nextMs == null) {
      // If over max (e.g. 4:xx:xx), clamp to max.
      const raw = ((next.hours || 0) * 3600 + (next.minutes || 0) * 60 + (next.seconds || 0)) * 1000
      nextMs = Math.min(FOCUS_MAX_TOTAL_MS, Math.max(60 * 1000, raw))
    }
    // Enforce min 1 minute
    if (nextMs < 60 * 1000) nextMs = 60 * 1000
    onChange(nextMs)
  }

  return (
    <div className="mx-auto w-full max-w-[420px]">
      <div className="flex items-start gap-2 sm:gap-4">
        <WheelColumn
          label="Hours"
          value={hours}
          options={hourOptions}
          onChange={(h) => {
            const next = { hours: h, minutes: h >= 4 ? 0 : minutes, seconds: h >= 4 ? 0 : seconds }
            update(next)
          }}
        />
        <div className="flex items-center pt-8 font-mono text-2xl text-muted/60" aria-hidden="true" style={{ height: ITEM_H * VISIBLE, paddingTop: ITEM_H * PAD + 8 }}>:</div>
        <WheelColumn
          label="Minutes"
          value={hours >= 4 ? 0 : minutes}
          options={minuteOptions}
          onChange={(m) => update({ hours, minutes: m, seconds: hours >= 4 ? 0 : seconds })}
        />
        <div className="flex items-center pt-8 font-mono text-2xl text-muted/60" aria-hidden="true" style={{ height: ITEM_H * VISIBLE, paddingTop: ITEM_H * PAD + 8 }}>:</div>
        <WheelColumn
          label="Seconds"
          value={hours >= 4 ? 0 : seconds}
          options={secondOptions}
          onChange={(s) => update({ hours, minutes: hours >= 4 ? 0 : minutes, seconds: s })}
        />
      </div>
      <p className="sr-only" aria-live="polite">
        Selected duration {String(hours).padStart(2, '0')} hours {String(minutes).padStart(2, '0')} minutes {String(seconds).padStart(2, '0')} seconds.
      </p>
    </div>
  )
}

export default TimeWheelPicker
