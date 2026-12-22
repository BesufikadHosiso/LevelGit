import { useEffect, useRef, useState } from 'react'
import { ExternalLink, GitCommitHorizontal, MoreHorizontal, Pencil, Plus, Trash2 } from 'lucide-react'
import Badge from '../ui/Badge'
import Button from '../ui/Button'
import Card from '../ui/Card'
import Input from '../ui/Input'
import Select from '../ui/Select'
import { getOfficialPathForRow } from '../../data/officialPaths'

const STATUS_STYLES = {
  active: 'moss',
  archived: 'amber',
  completed: 'indigo',
}

const MyPathCard = ({
  path,
  defaultOpen = false,
  commits,
  busy,
  onToggleStep,
  onLinkStep,
  onAddStep,
  onDeleteStep,
  onLeave,
  onRejoin,
  onDelete,
  onRename,
}) => {
  const [stepTitle, setStepTitle] = useState('')
  const [stepUrl, setStepUrl] = useState('')
  const [stepLabel, setStepLabel] = useState('')
  const [formError, setFormError] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [renaming, setRenaming] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    if (!menuOpen) return
    const onPointerDown = (event) => {
      if (!menuRef.current?.contains(event.target)) setMenuOpen(false)
    }
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen])

  const steps = path.path_steps ?? []
  const doneCount = steps.filter((step) => step.done).length
  const official = getOfficialPathForRow(path)
  const isCustom = !official
  const isArchived = path.status === 'archived'

  const submitStep = (event) => {
    event.preventDefault()
    const title = stepTitle.trim()
    if (!title) {
      setFormError('Give the step a title.')
      return
    }
    if (title.length > 160) {
      setFormError('Keep the step title under 160 characters.')
      return
    }
    const nextPosition = steps.reduce((max, step) => Math.max(max, step.position ?? 0), -1) + 1
    onAddStep({
      pathId: path.id,
      nextPosition,
      title,
      notes: '',
      resource_url: stepUrl.trim(),
      resource_label: stepLabel.trim(),
    })
    setStepTitle('')
    setStepUrl('')
    setStepLabel('')
    setFormError('')
  }

  return (
    <Card id={`path-${path.id}`} className="scroll-mt-24 p-5 sm:p-6" padded={false}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge color={isCustom ? 'neutral' : 'indigo'}>
              {isCustom ? 'Custom' : `Official · ${official.sourceName}`}
            </Badge>
            <Badge color={STATUS_STYLES[path.status] ?? 'neutral'}>
              {path.status === 'archived' ? 'Left' : path.status}
            </Badge>
          </div>
          <h3 className="mt-3 text-xl font-semibold tracking-tight text-ink">{path.title}</h3>
          {path.description && (
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">{path.description}</p>
          )}
        </div>
      </div>

      <div className="mt-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
          <span>
            {doneCount} of {steps.length} steps done
          </span>
          <span className="font-mono text-xs">
            {steps.length ? Math.round((doneCount / steps.length) * 100) : 0}%
          </span>
        </div>
        <progress
          className="progress-track mt-2 w-full"
          max={steps.length || 1}
          value={doneCount}
          aria-label={`Progress for ${path.title}`}
          aria-valuetext={`${doneCount} of ${steps.length} steps done`}
        />
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        {isArchived && (
          <Button variant="secondary" size="sm" disabled={busy} onClick={() => onRejoin(path)}>
            Rejoin path
          </Button>
        )}
        {path.status === 'completed' && (
          <Button variant="secondary" size="sm" disabled={busy} onClick={() => onRejoin(path)}>
            Reopen path
          </Button>
        )}
        <div className="relative ml-auto" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={`Actions for ${path.title}`}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            title="More actions"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-input text-muted transition-colors hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
          </button>
          {menuOpen && (
            <div
              role="menu"
              aria-label="Path actions"
              className="absolute right-0 top-full z-20 mt-1 min-w-40 rounded-input border border-border bg-surface p-1 shadow-popover"
            >
              {isCustom && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => { setMenuOpen(false); setRenaming((v) => !v) }}
                  className="flex min-h-10 w-full items-center gap-2 rounded-[6px] px-3 text-sm text-ink hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <Pencil className="h-4 w-4 text-muted" aria-hidden="true" />
                  Rename
                </button>
              )}
              {path.status === 'active' && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => { setMenuOpen(false); onLeave(path) }}
                  className="flex min-h-10 w-full items-center gap-2 rounded-[6px] px-3 text-sm text-ink hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  Leave
                </button>
              )}
              <button
                type="button"
                role="menuitem"
                onClick={() => { setMenuOpen(false); onDelete(path) }}
                className="flex min-h-10 w-full items-center gap-2 rounded-[6px] px-3 text-sm text-danger hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Delete
              </button>
            </div>
          )}
        </div>
      </div>

      <details className="mt-5 border-t border-border pt-4" defaultOpen={defaultOpen}>
        <summary className="cursor-pointer text-sm font-medium text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
          Steps
        </summary>

        {steps.length === 0 ? (
          <p className="mt-3 text-sm text-muted">No steps yet. Add one below to get moving.</p>
        ) : (
          <ol className="mt-4 space-y-4">
            {steps.map((step) => (
              <li key={step.id} className="rounded-input border border-border bg-surface-2/60 p-3">
                <div className="flex items-start gap-3">
                  <label className="flex min-h-11 flex-1 cursor-pointer items-start gap-3">
                    <input
                      type="checkbox"
                      checked={Boolean(step.done)}
                      disabled={busy}
                      onChange={(event) =>
                        onToggleStep({ path, stepId: step.id, done: event.target.checked })
                      }
                      aria-label={`Mark "${step.title}" as ${step.done ? 'not done' : 'done'}`}
                      className="mt-0.5 h-5 w-5 min-h-5 min-w-5 shrink-0 accent-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    />
                    <span
                      className={`min-w-0 text-sm leading-relaxed ${
                        step.done ? 'text-muted line-through' : 'font-medium text-ink'
                      }`}
                    >
                      {step.title}
                    </span>
                  </label>
                  <Button
                    variant="ghost"
                    size="icon"
                    disabled={busy}
                    aria-label={`Delete step "${step.title}"`}
                    onClick={() => onDeleteStep(step.id)}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>

                {step.resource_url && (
                  <a
                    href={step.resource_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex max-w-full items-start gap-1 break-words text-sm text-indigo underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <span className="min-w-0 break-all">
                      {step.resource_label || step.resource_url}
                    </span>
                    <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                )}

                {step.notes && !step.resource_url && (
                  <p className="mt-2 text-sm text-muted">{step.notes}</p>
                )}

                <div className="mt-3 flex items-center gap-2">
                  {step.commit_id && (
                    <span className="inline-flex shrink-0 items-center gap-1 font-mono text-xs text-moss">
                      <GitCommitHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                      linked
                    </span>
                  )}
                  {commits.length > 0 && (
                    <Select
                      aria-label={`Link a commit to "${step.title}"`}
                      value={step.commit_id ?? ''}
                      disabled={busy}
                      onChange={(event) => onLinkStep(step.id, event.target.value || null)}
                      className="min-h-10 w-full py-1.5 text-sm"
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
              </li>
            ))}
          </ol>
        )}

        <details className="mt-4">
          <summary className="cursor-pointer text-sm font-medium text-indigo focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
            Add your own step
          </summary>
          <form onSubmit={submitStep} className="mt-4 space-y-3" noValidate>
            {formError && (
              <p role="alert" className="text-sm text-danger">{formError}</p>
            )}
            <Input
              label="Step title"
              value={stepTitle}
              onChange={(event) => setStepTitle(event.target.value)}
              maxLength={160}
              placeholder="What will you work through next?"
            />
            <Input
              label="Resource link"
              type="url"
              inputMode="url"
              value={stepUrl}
              onChange={(event) => setStepUrl(event.target.value)}
              placeholder="https://..."
              hint="Optional · an official page or your own reference."
            />
            <Input
              label="Resource label"
              value={stepLabel}
              onChange={(event) => setStepLabel(event.target.value)}
              maxLength={80}
              placeholder="Official guide"
            />
            <Button type="submit" size="sm" disabled={busy || !stepTitle.trim()}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add step
            </Button>
          </form>
        </details>
      </details>

      {isCustom && renaming && (
        <div className="mt-4 border-t border-border pt-4">
          <p className="text-sm font-medium text-ink">Rename path</p>
          <RenameForm path={path} busy={busy} onRename={(id, patch) => { onRename(id, patch); setRenaming(false) }} />
        </div>
      )}
    </Card>
  )
}

function RenameForm({ path, busy, onRename }) {
  const [title, setTitle] = useState(path.title)
  const [description, setDescription] = useState(path.description || '')

  return (
    <form
      className="mt-4 space-y-3"
      onSubmit={(event) => {
        event.preventDefault()
        if (!title.trim()) return
        onRename(path.id, { title, description })
      }}
    >
      <Input
        label="Path title"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        maxLength={120}
      />
      <Input
        label="Description"
        textarea
        rows={2}
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        maxLength={1000}
      />
      <Button type="submit" size="sm" disabled={busy || !title.trim()}>
        Save path
      </Button>
    </form>
  )
}

export default MyPathCard
