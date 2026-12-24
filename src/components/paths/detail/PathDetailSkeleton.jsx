import Skeleton from '../../ui/Skeleton'

/** Mirrors the real detail layout: header, large ring, and timeline rows. */
const PathDetailSkeleton = () => (
  <div className="space-y-8" role="status" aria-label="Loading path">
    <div className="rounded-[16px] border border-border bg-surface p-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-11 w-20" />
        <Skeleton className="h-11 w-11 rounded-input" />
      </div>
      <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-3">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-8 w-72 max-w-full" />
          <Skeleton className="h-4 w-64 max-w-full" />
        </div>
        <Skeleton className="h-28 w-28 rounded-full" />
      </div>
    </div>
    <div className="space-y-4">
      <Skeleton className="h-4 w-16" />
      {[0, 1, 2, 3, 4].map((index) => (
        <div key={index} className="flex items-center gap-3">
          <Skeleton className="h-8 w-8 rounded-full" />
          <Skeleton className="h-5 flex-1" />
        </div>
      ))}
    </div>
  </div>
)

export default PathDetailSkeleton
