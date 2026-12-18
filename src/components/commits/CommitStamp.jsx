import { Check, GitCommitHorizontal } from 'lucide-react'

const CommitStamp = ({ commit, mode = 'create' }) => {
  const isEdit = mode === 'edit'

  return (
    <div className="flex flex-col items-center px-1 py-2 text-center">
      <div className="motion-safe:animate-stamp flex h-20 w-20 items-center justify-center rounded-full border-2 border-moss/30 bg-moss-soft text-moss">
        <Check className="h-9 w-9" strokeWidth={2.25} aria-hidden="true" />
      </div>
      <p className="mt-4 text-sm font-medium text-moss">{isEdit ? 'Updated' : 'Committed'}</p>
      <p className="mt-1 max-w-md text-xl font-semibold tracking-tight text-ink sm:text-2xl">
        {commit.title}
      </p>
      <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-border bg-surface-2 px-3 py-1 font-mono text-xs text-ink">
        <GitCommitHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
        commit {commit.short_hash || '······'}
      </p>
      <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
        {isEdit
          ? 'Your changes are saved and the timeline is up to date.'
          : 'Your learning journal has a new entry. It now counts toward momentum and skill levels.'}
      </p>
    </div>
  )
}

export default CommitStamp
