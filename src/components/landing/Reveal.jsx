import { useReveal, usePrefersReducedMotion } from './useReveal'

const Reveal = ({
  as: Tag = 'div',
  className = '',
  children,
  delay = 0,
  y = 12,
  style,
}) => {
  const [ref, visible] = useReveal(0.15)
  const reduced = usePrefersReducedMotion()
  const shown = reduced || visible

  return (
    <Tag
      ref={ref}
      className={className}
      style={{
        ...style,
        opacity: shown ? 1 : 0,
        transform: shown ? 'none' : `translateY(${y}px)`,
        transition: reduced
          ? 'none'
          : `opacity 600ms cubic-bezier(0.2,0.8,0.2,1) ${delay}ms, transform 600ms cubic-bezier(0.2,0.8,0.2,1) ${delay}ms`,
      }}
    >
      {children}
    </Tag>
  )
}

export default Reveal
