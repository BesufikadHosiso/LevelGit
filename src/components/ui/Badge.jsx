import { cn } from '../../lib/utils'

const colorMap = {
  neutral: 'border-border bg-surface-2 text-muted',
  accent: 'border-transparent bg-accent text-on-accent',
  indigo: 'border-indigo/25 bg-indigo-soft text-indigo',
  moss: 'border-moss/25 bg-moss-soft text-moss',
  amber: 'border-amber/30 bg-amber-soft text-ink',
  danger: 'border-danger/25 bg-danger/10 text-danger',
  // v1 aliases kept for gradual migration
  green: 'border-moss/25 bg-moss-soft text-moss',
  purple: 'border-indigo/25 bg-indigo-soft text-indigo',
  streak: 'border-transparent bg-accent text-on-accent',
}

const Badge = ({ label, children, color = 'neutral', className = '' }) => {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[11px] leading-4 tracking-wide',
        colorMap[color] ?? colorMap.neutral,
        className,
      )}
    >
      {children || label}
    </span>
  )
}

export default Badge
