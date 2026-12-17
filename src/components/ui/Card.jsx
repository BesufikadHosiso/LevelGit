import { cn } from '../../lib/utils'

const Card = ({
  children,
  className = '',
  padded = true,
  interactive = false,
  as: Component = 'div',
  ...props
}) => {
  return (
    <Component
      className={cn(
        'rounded-card border border-border bg-surface',
        padded && 'p-5 sm:p-6',
        interactive &&
          'cursor-pointer transition-colors duration-150 ease-standard hover:bg-surface-2',
        className,
      )}
      {...props}
    >
      {children}
    </Component>
  )
}

export default Card
