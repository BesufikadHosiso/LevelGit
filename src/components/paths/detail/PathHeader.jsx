import { Link } from 'react-router-dom'
import { ArrowLeft, Check, Pencil, RotateCcw, Trash2, Undo2 } from 'lucide-react'
import Card from '../../ui/Card'
import ProgressRing from '../../ui/ProgressRing'
import ActionMenu from '../../ui/ActionMenu'
import PathMeta from '../shared/PathMeta'
import StepCount from '../shared/StepCount'

/** Page heading for a single path: back link, identity, large ring, actions. */
const PathHeader = ({
  path,
  progress,
  justCompleted = false,
  onEdit,
  onLeave,
  onRejoin,
  onDelete,
}) => {
  const isCustom = !path.template_id
  const menuItems = []
  if (isCustom) {
    menuItems.push({ id: 'edit', label: 'Edit path', icon: Pencil, onSelect: onEdit })
  }
  if (path.status === 'active') {
    menuItems.push({ id: 'leave', label: 'Leave path', icon: Undo2, onSelect: onLeave })
  }
  if (path.status === 'archived') {
    menuItems.push({ id: 'rejoin', label: 'Rejoin path', icon: RotateCcw, onSelect: onRejoin })
  }
  if (path.status === 'completed') {
    menuItems.push({ id: 'reopen', label: 'Reopen path', icon: RotateCcw, onSelect: onRejoin })
  }
  menuItems.push({
    id: 'delete',
    label: 'Delete path',
    icon: Trash2,
    danger: true,
    separatorBefore: true,
    onSelect: onDelete,
  })

  return (
    <Card className="paths-enter rounded-[16px] p-6 shadow-card" padded={false}>
      <div className="flex items-center justify-between gap-3">
        <Link
          to="/paths"
          state={{ restoreScroll: true }}
          className="inline-flex min-h-11 items-center gap-2 rounded-input text-sm font-medium text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Paths
        </Link>
        <ActionMenu items={menuItems} label={`Actions for ${path.title}`} />
      </div>

      <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          <PathMeta path={path} />
          <h1 className="mt-3 font-display text-[2rem] leading-[1.12] font-semibold tracking-tight text-ink">
            {path.title}
          </h1>
          {path.description && (
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted">
              {path.description}
            </p>
          )}
          {progress.isComplete && (
            <p
              role="status"
              className={`mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-moss ${
                justCompleted ? 'paths-celebrate' : ''
              }`}
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              All steps done.
            </p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-4 sm:flex-col sm:items-end sm:gap-3">
          <ProgressRing
            size="xl"
            done={progress.doneCount}
            total={progress.total}
            percent={progress.percent}
            completed={progress.isComplete}
            label={`${progress.doneCount} of ${progress.total} steps done`}
          />
          <StepCount done={progress.doneCount} total={progress.total} />
        </div>
      </div>
    </Card>
  )
}

export default PathHeader
