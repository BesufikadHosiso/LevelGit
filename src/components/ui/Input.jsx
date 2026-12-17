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
        <label htmlFor={inputId} className="text-sm font-medium text-ink">
          {label}
        </label>
      )}
      <Component
        ref={ref}
        id={inputId}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        className={cn(
          'w-full min-h-11 rounded-input border border-border bg-surface px-3.5 py-2.5 text-base text-ink',
          'placeholder:text-faint transition-colors duration-150 ease-standard',
          'focus:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
          'disabled:cursor-not-allowed disabled:bg-surface-2 disabled:opacity-60',
          textarea && 'min-h-28 resize-y leading-relaxed',
          error && 'border-danger focus:border-danger focus-visible:outline-danger',
          className,
        )}
        {...props}
      />
      {error ? (
        <p id={`${inputId}-error`} className="text-sm text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  )
})

export default Input
