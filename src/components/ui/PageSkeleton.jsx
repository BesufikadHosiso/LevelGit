import Skeleton from './Skeleton'

/**
 * Content-level placeholder used while a page chunk loads inside the app shell.
 * Follows Apple's loading guidance: show placeholder content immediately and
 * keep navigation available instead of covering the app with a spinner.
 */
export default function PageSkeleton({ label = 'Loading page' }) {
  return (
    <div className="space-y-5" role="status" aria-label={label}>
      <Skeleton className="h-9 w-40 rounded-input" />
      <Skeleton className="h-4 w-full max-w-md rounded-input" />
      <Skeleton className="h-28 w-full rounded-card" />
      <div className="grid gap-5 lg:grid-cols-2">
        <Skeleton className="h-80 w-full rounded-card" />
        <Skeleton className="h-80 w-full rounded-card" />
      </div>
    </div>
  )
}
