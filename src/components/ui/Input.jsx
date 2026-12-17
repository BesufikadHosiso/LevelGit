import { forwardRef, useId } from 'react'
import { cn } from '../../lib/utils'

const Input = forwardRef(function Input(
  { label, textarea = false, error, hint, className = '', containerClassName = '', id, ...props },
  ref,
) {
  const generatedId = useId()
  const inputId = id || generatedId
  const Component = textarea ? 'textarea' : 'input'
  const describedBy = error
    ? `${inputId}-error`
    : hint
      ? `${inputId}-hint`
      : undefined

  return (
    <div className={cn('flex w-full flex-col gap-1.5', containerClassName)}>
      {label && (
        <label htmlFor={inputId} className="label-mono">
          {label}
        </label>
      )}
      <Component
        ref={ref}
        id={inputId}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        className={cn(
          'w-full rounded-input border border-border bg-surface px-3.5 py-2.5 text-sm text-ink',
          'placeholder:text-faint transition-[border-color,box-shadow] duration-150 ease-standard',
          'focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20',
          'disabled:cursor-not-allowed disabled:opacity-50',
          textarea && 'min-h-28 resize-y leading-relaxed',
          error && 'border-danger focus:border-danger focus:ring-danger/20',
          className,
        )}
        {...props}
      />
      {error ? (
        <p id={`${inputId}-error`} className="text-xs text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="text-xs text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  )
})

export default Input
