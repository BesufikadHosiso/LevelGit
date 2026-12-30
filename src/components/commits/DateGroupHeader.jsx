import { cn } from '../../lib/utils'

const DateGroupHeader = ({ label, countLabel, durationLabel, className }) => (
  <div className={cn('sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-border bg-bg/95 px-2 py-2 backdrop-blur-sm', className)}>
    <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">{label}</h2>
    <p className="text-[11px] tabular-nums text-faint">
      {countLabel}{durationLabel ? ` · ${durationLabel}` : ''}
    </p>
  </div>
)

export default DateGroupHeader
