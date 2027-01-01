import { useEffect, useId, useRef } from 'react'
import { ExternalLink, GitCommitHorizontal, Pencil, X } from 'lucide-react'
import Button from '../ui/Button'
import { formatCommitTimestamp, formatDuration } from '../../lib/dates'

const CommitDetailDialog = ({ commit, timeZone = 'UTC', onClose, onEdit, onViewTimeline }) => {
  const dialogRef = useRef(null)
  const titleId = useId()
  const timestamp = commit ? formatCommitTimestamp(commit.committed_at, timeZone) : null
  const skills = commit?.skills ?? []
  const duration = formatDuration(commit?.duration_minutes)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return undefined
    if (commit && !dialog.open) dialog.showModal()
    if (!commit && dialog.open) dialog.close()
    return () => { if (dialog.open) dialog.close() }
  }, [commit])

  const close = () => onClose?.()
  const handleCancel = (event) => { event.preventDefault(); close() }
  const handleBackdrop = (event) => { if (event.target === dialogRef.current) close() }

  return (
    <dialog ref={dialogRef} aria-labelledby={titleId} onCancel={handleCancel} onClick={handleBackdrop}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl bg-transparent p-0 text-ink backdrop:bg-scrim backdrop:backdrop-blur-sm">
      {commit && (
        <div className="max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain rounded-modal border border-border bg-surface text-ink shadow-popover">
          <header className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-border bg-surface/95 px-5 py-4 backdrop-blur sm:px-6">
            <div className="min-w-0">
              <p className="flex items-center gap-2 text-xs font-medium text-muted">
                <GitCommitHorizontal className="h-4 w-4" aria-hidden="true" />
                Commit details
              </p>
              <h2 id={titleId} className="mt-2 break-words text-xl font-semibold tracking-tight text-ink">{commit.title}</h2>
              <p className="mt-1 text-xs text-muted">{timestamp?.label}{commit.short_hash ? ` · ${commit.short_hash}` : ''}</p>
            </div>
            <button type="button" onClick={close} aria-label="Close commit details"
              className="-mt-1 -mr-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-input text-muted hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent">
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </header>

          <div className="space-y-5 px-5 py-5 sm:px-6">
            {commit.insight ? <section><h3 className="text-xs font-semibold uppercase tracking-wide text-muted">What I learned</h3><p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ink">{commit.insight}</p></section> : null}
            {commit.built ? <section><h3 className="text-xs font-semibold uppercase tracking-wide text-muted">What I built</h3><p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ink">{commit.built}</p></section> : null}
            {skills.length > 0 ? <section><h3 className="text-xs font-semibold uppercase tracking-wide text-muted">Skills</h3><div className="mt-2 flex flex-wrap gap-2">{skills.map((skill) => <span key={skill.id} className="rounded-full border border-border bg-surface-2 px-3 py-1 text-xs text-ink">{skill.name}</span>)}</div></section> : null}
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">Session details</h3>
              <dl className="mt-2 grid grid-cols-2 gap-3">
                <div><dt className="text-xs text-muted">Duration</dt><dd className="mt-1 text-sm font-medium text-ink">{duration || 'Not recorded'}</dd></div>
                <div><dt className="text-xs text-muted">Energy</dt><dd className="mt-1 text-sm font-medium capitalize text-ink">{commit.energy || 'Not recorded'}</dd></div>
              </dl>
            </section>
            {commit.evidence_url ? <a href={commit.evidence_url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-accent hover:underline hover:underline-offset-4"><ExternalLink className="h-4 w-4" aria-hidden="true"/>{commit.evidence_label || 'Open evidence'}</a> : null}
          </div>

          <footer className="flex flex-col gap-2 border-t border-border bg-surface/95 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
            <Button variant="secondary" onClick={onViewTimeline} className="sm:w-auto">View in Commits</Button>
            <Button onClick={onEdit} className="sm:w-auto"><Pencil className="h-4 w-4" aria-hidden="true"/>Edit commit</Button>
          </footer>
        </div>
      )}
    </dialog>
  )
}

export default CommitDetailDialog
