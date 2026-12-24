import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Card from '../../ui/Card'
import ProgressRing from '../../ui/ProgressRing'
import { buttonClasses } from '../../../lib/buttonStyles'
import PathMeta from '../shared/PathMeta'
import StepCount from '../shared/StepCount'

/** Focal point of the Paths list: the most recently updated active path. */
const ContinueCard = ({ path, progress, nextStep }) => {
  const label = `${path.title}. ${nextStep ? `Up next: ${nextStep.title}. ` : ''}${progress.doneCount} of ${progress.total} steps done. Continue.`

  return (
    <Card
      as={Link}
      to={`/paths/${path.id}`}
      aria-label={label}
      className="paths-enter-1 group flex flex-col gap-6 rounded-[16px] p-6 shadow-card transition-[border-color,transform,box-shadow] duration-200 ease-standard hover:-translate-y-0.5 hover:border-border-strong motion-safe:active:scale-[0.99] motion-reduce:transition-none sm:flex-row sm:items-center sm:justify-between"
      padded={false}
    >
      <div className="min-w-0 flex-1">
        <PathMeta path={path} />
        <h2 className="mt-3 line-clamp-2 font-display text-[2rem] leading-[1.12] font-semibold tracking-tight text-ink">
          {path.title}
        </h2>
        {path.description && (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
            {path.description}
          </p>
        )}
        {nextStep && (
          <p className="mt-5 text-sm leading-relaxed text-muted">
            Up next:{' '}
            <span className="font-medium text-ink">{nextStep.title}</span>
          </p>
        )}
      </div>

      <div className="flex shrink-0 flex-col gap-4 sm:items-end">
        <div className="flex items-center gap-4">
          <ProgressRing
            size="lg"
            done={progress.doneCount}
            total={progress.total}
            percent={progress.percent}
            label={`${progress.doneCount} of ${progress.total} steps done`}
          />
          <StepCount done={progress.doneCount} total={progress.total} />
        </div>
        <span className={buttonClasses({ className: 'w-full sm:w-auto' })} aria-hidden="true">
          Continue
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
    </Card>
  )
}

export default ContinueCard
