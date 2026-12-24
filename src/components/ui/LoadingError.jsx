import { Suspense, lazy } from 'react'
import Button from './Button'
import { cn } from '../../lib/utils'

// Deferred so the animated icon library stays out of the initial app bundle.
const LoadingErrorIcon = lazy(() => import('./LoadingErrorIcon'))

/** Shared error screen with a subtle animated icon and a clear retry action. */
export function LoadingError({
  title,
  message,
  onRetry,
  retryLabel = 'Try again',
  fullScreen = false,
  secondaryAction = null,
  className = '',
}) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center gap-4 px-6 py-10 text-center',
        fullScreen ? 'fixed inset-0 z-[80] overflow-y-auto bg-bg' : 'bg-surface',
        className,
      )}
    >
      <Suspense fallback={<span className="h-9 w-9 shrink-0" aria-hidden="true" />}>
        <LoadingErrorIcon />
      </Suspense>
      <div className="max-w-md space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{title}</h1>
        <p className="text-sm leading-relaxed text-muted">{message}</p>
      </div>
      {(onRetry || secondaryAction) && (
        <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
          {onRetry && <Button onClick={onRetry}>{retryLabel}</Button>}
          {secondaryAction}
        </div>
      )}
    </div>
  )
}

export default LoadingError
