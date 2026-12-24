import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import ProgressRing from '../../ui/ProgressRing'

/** Slim progress bar inside page content, shown only after scrolling past PathHeader. */
const StickyPathBar = ({ path, progress, anchorRef }) => {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const anchor = anchorRef?.current
    if (!anchor || typeof IntersectionObserver === 'undefined') return undefined
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(!entry.isIntersecting && entry.boundingClientRect.top < 0),
      { threshold: 0 },
    )
    observer.observe(anchor)
    return () => observer.disconnect()
  }, [anchorRef])

  if (!visible) return null

  return (
    <div className="sticky top-[4.25rem] z-20 -mx-4 border-y border-border bg-surface/95 px-4 shadow-card sm:-mx-6 sm:px-6 lg:mx-0 lg:top-0 lg:rounded-card lg:border lg:px-0">
      <div className="flex min-h-14 items-center gap-3">
        <Link
          to="/paths"
          state={{ restoreScroll: true }}
          className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-input text-sm font-medium text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Paths
        </Link>
        <span className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">
          {path.title}
        </span>
        <div className="flex shrink-0 items-center gap-2">
          <ProgressRing
            size="xs"
            showValue={false}
            done={progress.doneCount}
            total={progress.total}
            percent={progress.percent}
            completed={progress.isComplete}
            label={`${progress.doneCount} of ${progress.total} steps done`}
          />
          <span className="font-mono text-sm font-medium tabular-nums text-ink">
            {progress.isComplete ? 'Done' : `${progress.percent}%`}
          </span>
        </div>
      </div>
    </div>
  )
}

export default StickyPathBar
