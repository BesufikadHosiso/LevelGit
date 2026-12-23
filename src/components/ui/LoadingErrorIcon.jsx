import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'motion/react'
import { CircleHelpIcon } from 'lucide-animated'

export default function LoadingErrorIcon() {
  const reducedMotion = useReducedMotion()
  const iconRef = useRef(null)

  useEffect(() => {
    const icon = iconRef.current
    if (!icon) return undefined
    if (reducedMotion) {
      icon.stopAnimation()
      return undefined
    }
    icon.startAnimation()
    return () => icon.stopAnimation()
  }, [reducedMotion])

  return (
    <CircleHelpIcon
      ref={iconRef}
      size={36}
      animateOnHover={!reducedMotion}
      className="text-muted"
      aria-hidden="true"
    />
  )
}
