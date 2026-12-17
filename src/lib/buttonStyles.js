import { cn } from './utils'

const variants = {
  primary: 'bg-accent text-on-accent hover:brightness-95 active:brightness-90',
  secondary:
    'bg-surface text-ink border border-border-strong hover:bg-surface-2 active:bg-surface-2',
  ghost: 'bg-transparent text-ink hover:bg-surface-2 active:bg-surface-2',
  danger: 'border border-danger/40 text-danger hover:bg-danger hover:text-bg active:brightness-95',
}

const sizes = {
  sm: 'min-h-10 px-3.5 py-2 text-sm gap-1.5',
  md: 'min-h-11 px-4 py-2.5 text-sm gap-2',
  lg: 'min-h-12 px-5 py-3 text-base gap-2',
  icon: 'h-11 w-11 p-0',
}

export function buttonClasses({ variant = 'primary', size = 'md', fullWidth = false, className = '' } = {}) {
  return cn(
    'inline-flex cursor-pointer items-center justify-center rounded-input text-center font-medium no-underline select-none',
    'transition-[background-color,color,border-color,filter,box-shadow,scale] duration-150 ease-standard',
    'motion-safe:active:scale-[0.98]',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
    'disabled:pointer-events-none disabled:opacity-40',
    variants[variant] ?? variants.primary,
    sizes[size] ?? sizes.md,
    fullWidth && 'w-full',
    className,
  )
}
