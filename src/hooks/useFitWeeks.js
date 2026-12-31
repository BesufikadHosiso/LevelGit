import { useEffect, useState } from 'react'

// Measure the grid wrapper, not the whole section. ResizeObserver performs the
// first measurement after observe(), avoiding a synchronous state update effect.
export function useFitWeeks(ref, { min = 8, max = 52, fallback = 16, maxCell = 16 } = {}) {
  const [layout, setLayout] = useState({ weeks: fallback, cell: null })

  useEffect(() => {
    const element = ref.current
    if (!element || typeof ResizeObserver === 'undefined') return undefined

    const observer = new ResizeObserver(() => {
      const styles = window.getComputedStyle(element)
      const base = Number.parseFloat(styles.getPropertyValue('--cell-base')) || 12
      const gap = Number.parseFloat(styles.getPropertyValue('--gap')) || 3
      const width = element.clientWidth
      if (!width) return
      const fit = Math.floor((width + gap) / (base + gap))
      const weeks = Math.max(min, Math.min(max, fit))
      const grown = Math.floor(((width + gap) / weeks - gap) * 10) / 10
      const cell = Math.max(base, Math.min(Math.max(base, maxCell), grown))
      setLayout((current) => (
        current.weeks === weeks && current.cell === cell ? current : { weeks, cell }
      ))
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref, min, max, maxCell])

  return layout
}
