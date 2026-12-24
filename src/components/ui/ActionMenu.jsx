import { useEffect, useRef, useState } from 'react'
import { MoreHorizontal } from 'lucide-react'

/** Shared dropdown menu with pointer, Escape, and arrow-key support. */
const ActionMenu = ({
  items,
  label,
  className = '',
  dropUp = false,
}) => {
  const [open, setOpen] = useState(false)
  const [autoDropUp, setAutoDropUp] = useState(false)
  const wrapperRef = useRef(null)
  const triggerRef = useRef(null)
  const itemRefs = useRef([])

  const enabledItems = items.filter((item) => !item.disabled)
  const visibleItems = items

  useEffect(() => {
    if (!open) return undefined
    const onPointerDown = (event) => {
      if (!wrapperRef.current?.contains(event.target)) setOpen(false)
    }
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const toggle = () => {
    if (!open && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect()
      setAutoDropUp(window.innerHeight - rect.bottom < 220 && rect.top > 220)
    }
    setOpen((current) => !current)
  }

  const handleTriggerKeyDown = (event) => {
    if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
      if (event.key === 'ArrowDown') {
        event.preventDefault()
        setOpen(true)
        requestAnimationFrame(() => itemRefs.current[0]?.focus())
      }
    }
  }

  const handleItemKeyDown = (event, index) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const count = enabledItems.length
      if (!count) return
      const enabledIndexes = visibleItems
        .map((item, i) => (item.disabled ? -1 : i))
        .filter((i) => i !== -1)
      const currentEnabled = enabledIndexes.indexOf(index)
      const delta = event.key === 'ArrowDown' ? 1 : -1
      const next = enabledIndexes[(currentEnabled + delta + count) % count]
      itemRefs.current[next]?.focus()
    } else if (event.key === 'Home') {
      event.preventDefault()
      itemRefs.current[enabledItems[0] ? visibleItems.indexOf(enabledItems[0]) : 0]?.focus()
    } else if (event.key === 'End') {
      event.preventDefault()
      const last = enabledItems[enabledItems.length - 1]
      itemRefs.current[last ? visibleItems.indexOf(last) : 0]?.focus()
    }
  }

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        onClick={toggle}
        onKeyDown={handleTriggerKeyDown}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-input text-muted transition-colors hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <MoreHorizontal className="h-5 w-5" aria-hidden="true" />
      </button>
      {open && (
        <div
          role="menu"
          aria-label={label}
          className={`absolute right-0 z-[60] max-h-[min(50dvh,320px)] min-w-44 overflow-y-auto overscroll-contain rounded-input border border-border bg-surface p-1 shadow-popover ${
            dropUp || autoDropUp ? 'bottom-full mb-1' : 'top-full mt-1'
          }`}
        >
          {visibleItems.map((item, index) => {
            const Icon = item.icon
            return (
              <button
                key={item.id}
                ref={(node) => { itemRefs.current[index] = node }}
                type="button"
                role="menuitem"
                disabled={item.disabled}
                onKeyDown={(event) => handleItemKeyDown(event, index)}
                onClick={() => {
                  setOpen(false)
                  triggerRef.current?.focus()
                  item.onSelect?.()
                }}
                className={`flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-[6px] px-3 text-left text-sm transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-40 ${
                  item.danger ? 'text-danger' : 'text-ink'
                } ${index > 0 && item.separatorBefore ? 'mt-1 border-t border-border pt-1' : ''}`}
              >
                {Icon && (
                  <Icon className="h-4 w-4 shrink-0 text-current" strokeWidth={1.75} aria-hidden="true" />
                )}
                <span className="min-w-0 flex-1">{item.label}</span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default ActionMenu
