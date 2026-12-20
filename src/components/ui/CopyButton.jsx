import { useEffect, useId, useRef, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import Button from './Button'
import { cn } from '../../lib/utils'

let lastMessage = ''

function announce(message) {
  if (message && message === lastMessage) return `${message}\u00a0`
  lastMessage = message
  return message
}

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
  const timeoutRef = useRef(null)
  const [feedback, setFeedback] = useState({ message: '', ok: false })

  useEffect(() => {
    const copy = async (source) => {
      const target = document.getElementById(targetId)
      if (!target || !source) return
      const text = target.matches('input, textarea')
        ? target.value
        : (target.innerText || target.textContent || '').trim()
      if (!text) return

      let copied
      try {
        await navigator.clipboard.writeText(text)
        copied = true
      } catch {
        copied = false
      }

      const nextMessage = announce(copied ? 'Copied' : failureLabel)
      window.clearTimeout(timeoutRef.current)
      setFeedback({ message: nextMessage, ok: copied })
      timeoutRef.current = window.setTimeout(() => {
        setFeedback({ message: '', ok: false })
        lastMessage = ''
      }, 2000)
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
      window.clearTimeout(timeoutRef.current)
    }
  }, [failureLabel, targetId])

  const { message, ok } = feedback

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
        {ok ? (
          <Check className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        ) : (
          <Copy className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        )}
        {label}
      </Button>
      <span id={targetId} className="sr-only">
        {value}
      </span>
      <span
        role="status"
        className={cn(
          'shrink-0 text-xs text-muted transition-opacity duration-150',
          message ? 'opacity-100' : 'opacity-0',
        )}
      >
        {message || '\u00a0'}
      </span>
    </span>
  )
}

export default CopyButton
