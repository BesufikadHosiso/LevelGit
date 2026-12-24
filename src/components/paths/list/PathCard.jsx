import { Link } from 'react-router-dom'
import Card from '../../ui/Card'
import ProgressRing from '../../ui/ProgressRing'
import PathMeta from '../shared/PathMeta'
import StepCount from '../shared/StepCount'

/** One link, equal height in a grid, footer pinned to the bottom. */
const PathCard = ({ path, progress, quiet = false, entranceClass = '' }) => {
  const isCompleted = progress.isComplete
  const isMuted = quiet || path.status === 'archived' || isCompleted

  return (
    <Card
      as={Link}
      id={`path-${path.id}`}
      to={`/paths/${path.id}`}
      aria-label={`${path.title}. ${progress.doneCount} of ${progress.total} steps done${isCompleted ? ', completed' : ''}${path.status === 'archived' ? ', left' : ''}.`}
      className={`group flex h-full w-full flex-col rounded-[16px] p-6 shadow-card transition-[border-color,transform] duration-200 ease-standard hover:-translate-y-0.5 hover:border-border-strong motion-safe:active:scale-[0.99] motion-reduce:transition-none ${entranceClass}`}
      padded={false}
    >
      <PathMeta path={path} className={isMuted ? 'text-faint' : 'text-muted'} />
      <h3
        className={`mt-3 line-clamp-2 text-xl leading-snug font-semibold tracking-tight ${
          isMuted ? 'text-muted' : 'text-ink'
        }`}
      >
        {path.title}
      </h3>
      {path.description && (
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
          {path.description}
        </p>
      )}

      <div className="mt-auto flex items-end justify-between gap-4 pt-6">
        <StepCount done={progress.doneCount} total={progress.total} />
        <ProgressRing
          size="sm"
          done={progress.doneCount}
          total={progress.total}
          percent={progress.percent}
          completed={isCompleted}
          label={`${progress.doneCount} of ${progress.total} steps done${isCompleted ? ', completed' : ''}`}
        />
      </div>
    </Card>
  )
}

export default PathCard
