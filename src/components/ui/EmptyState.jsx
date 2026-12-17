import { cn } from '../../lib/utils'

const EmptyState = ({ icon: Icon, title, description, action, className = '', showBox = true }) => {
  return (
    <div
      className={cn(
        'flex w-full flex-col items-center justify-center px-6 py-10 text-center',
        showBox && 'rounded-card border border-dashed border-border-strong bg-surface/60',
        className,
      )}
    >
      {Icon && (
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-card border border-border bg-surface-2 text-accent">
          <Icon className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
        </div>
      )}
      <h3 className="font-display text-3xl leading-tight tracking-tight text-ink">{title}</h3>
      {description && (
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">{description}</p>
      )}
      {action && <div className="mt-6 w-full max-w-56">{action}</div>}
    </div>
  )
}

export default EmptyState
