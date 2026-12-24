import Skeleton from '../../ui/Skeleton'

/** Mirrors the real list: header, focal card, then a 2-column card grid. */
const PathsSkeleton = () => (
  <div className="space-y-8" role="status" aria-label="Loading paths">
    <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-3">
        <Skeleton className="h-8 w-28" />
        <Skeleton className="h-4 w-72 max-w-full" />
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Skeleton className="h-11 w-full sm:w-36" />
        <Skeleton className="h-11 w-full sm:w-32" />
      </div>
    </div>

    <Skeleton className="h-48 w-full rounded-[16px]" />

    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
      <Skeleton className="h-44 rounded-[16px]" />
      <Skeleton className="h-44 rounded-[16px]" />
    </div>
  </div>
)

export default PathsSkeleton
