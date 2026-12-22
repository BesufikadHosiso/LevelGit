import { useReveal, usePrefersReducedMotion } from './useReveal'

const Reveal = ({ as: Tag = 'div', className = '', style, children, delay = 0, y = 20 }) => {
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
        transition: reduced ? 'none' : `opacity 500ms cubic-bezier(0.2,0.8,0.2,1) ${delay}ms, transform 500ms cubic-bezier(0.2,0.8,0.2,1) ${delay}ms`,
        willChange: shown ? undefined : 'opacity, transform',
      }}
    >
      {children}
    </Tag>
  )
}

export default Reveal
