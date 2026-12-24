import { useEffect, useId, useRef } from 'react'
import { Copy } from 'lucide-react'
import Button from './Button'
import { useToast } from './useToast'

/**
 * Copies a value with the Async Clipboard API. Uses Invoker Commands when the
 * browser supports them and a click listener as the documented fallback.
 */
const CopyButton = ({
  value,
  label = 'Copy link',
  failureLabel = 'Copy failed',
  variant = 'secondary',
  size = 'sm',
  className = '',
}) => {
  const targetId = useId()
  const buttonRef = useRef(null)
  const toast = useToast()

  useEffect(() => {
    const copy = async (source) => {
      const target = document.getElementById(targetId)
      if (!target || !source) return
      const text = target.matches('input, textarea')
        ? target.value
        : (target.innerText || target.textContent || '').trim()
      if (!text) return

      try {
        await navigator.clipboard.writeText(text)
        toast.success('Copied to clipboard')
      } catch {
        toast.error(failureLabel)
      }
    }

    const handleCommand = (event) => {
      if (event.command === '--copy' && event.source === buttonRef.current) {
        event.preventDefault()
        copy(event.source)
      }
    }

    const handleFallbackClick = (event) => {
      if (event.defaultPrevented) return
      const button = event.target.closest?.('button[command="--copy"]')
      if (button !== buttonRef.current) return
      const target = document.getElementById(button.getAttribute('commandfor'))
      if (target) copy(button)
    }

    document.addEventListener('command', handleCommand, true)
    if (!('CommandEvent' in window)) {
      document.addEventListener('click', handleFallbackClick, true)
    }

    return () => {
      document.removeEventListener('command', handleCommand, true)
      document.removeEventListener('click', handleFallbackClick, true)
    }
  }, [failureLabel, targetId, toast])

  return (
    <span className="inline-flex min-w-0 items-center gap-2">
      <Button
        ref={buttonRef}
        type="button"
        variant={variant}
        size={size}
        command="--copy"
        commandfor={targetId}
        className={className}
      >
        <Copy className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        {label}
      </Button>
      <span id={targetId} className="sr-only">
        {value}
      </span>
    </span>
  )
}

export default CopyButton
