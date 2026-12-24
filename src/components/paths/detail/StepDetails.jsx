import { ExternalLink, GitCommitHorizontal, Pencil, Trash2 } from 'lucide-react'
import Button from '../../ui/Button'
import Select from '../../ui/Select'
import ActionMenu from '../../ui/ActionMenu'

/** Expanded step content: resource, notes, linked commit, edit/delete and step menu. */
const StepDetails = ({
  step,
  commits,
  saving = false,
  menuItems = [],
  onLinkCommit,
  onEdit,
  onDelete,
}) => {
  const linkedCommit = commits.find((commit) => commit.id === step.commit_id)

  return (
    <div className="space-y-4">
      {step.resource_url && (
        <a
          href={step.resource_url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex max-w-full items-start gap-1.5 break-words text-sm text-indigo underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <span className="min-w-0 break-all">{step.resource_label || step.resource_url}</span>
          <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      )}

      {step.notes && <p className="text-sm leading-relaxed text-muted">{step.notes}</p>}

      <div className="space-y-2">
        {step.commit_id && linkedCommit && (
          <p className="inline-flex max-w-full items-center gap-1.5 font-mono text-sm text-moss">
            <GitCommitHorizontal className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">
              {linkedCommit.short_hash} · {linkedCommit.title}
            </span>
          </p>
        )}
        {commits.length > 0 && (
          <Select
            aria-label={`Link a commit to "${step.title}"`}
            value={step.commit_id ?? ''}
            disabled={saving}
            onChange={(event) => onLinkCommit(step.id, event.target.value || null)}
          >
            <option value="">{step.commit_id ? 'Change linked commit' : 'Link a commit'}</option>
            {commits.map((commit) => (
              <option key={commit.id} value={commit.id}>
                {commit.short_hash} · {commit.title}
              </option>
            ))}
          </Select>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
        <Button variant="secondary" disabled={saving} onClick={() => onEdit(step)}>
          <Pencil className="h-4 w-4" aria-hidden="true" />
          Edit
        </Button>
        <Button variant="ghost" disabled={saving} onClick={() => onDelete(step)}>
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          Delete
        </Button>
        {menuItems.length > 0 && (
          <ActionMenu items={menuItems} label={`Step actions for "${step.title}"`} className="ml-auto" />
        )}
      </div>
    </div>
  )
}

export default StepDetails
