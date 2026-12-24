import { RotateCcw } from 'lucide-react'
import Button from '../../components/ui/Button'
import { formatDuration } from '../../lib/dates'

const ENERGY_LABELS = {
  low: 'Low energy',
  medium: 'Medium energy',
  high: 'High energy',
}

const FocusComplete = ({
  completion,
  onLogCommit,
  onSaveOnly,
  onRetrySave,
  onStartAnother,
}) => {
  const minutes = completion?.payload?.duration_minutes ?? completion?.minutes ?? 0
  const energy = completion?.energy
  const saved = Boolean(completion?.session)
  const saving = Boolean(completion?.saving)
  const failed = Boolean(completion?.error) && !saved && !saving

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center py-10 text-center sm:py-16">
      <div className="focus-enter flex flex-col items-center">
        <div className="relative flex h-24 w-24 items-center justify-center rounded-full border border-moss/25 bg-moss-soft text-moss">
          <svg viewBox="0 0 24 24" className="h-10 w-10" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6 9 17l-5-5" className="focus-check-path" />
          </svg>
        </div>

        <p className="mt-8 text-sm font-medium text-muted">Focus</p>
        <h1 className="mt-3 text-balance font-display text-[clamp(2rem,1.4rem+3vw,3.5rem)] font-semibold leading-[1.05] tracking-tight text-ink">
          Session complete
        </h1>
        <p className="mt-5 text-lg text-muted">
          <span className="font-medium text-ink tabular-nums">{formatDuration(minutes) || `${minutes} min`}</span>
          {' '}focused
          {energy ? <span className="text-muted"> · {ENERGY_LABELS[energy] || energy}</span> : null}
        </p>

        <div className="mt-4 min-h-6 text-sm" aria-live="polite">
          {saving && <p className="text-muted">Saving your session…</p>}
          {!saving && saved && <p className="text-moss">Session saved.</p>}
          {!saving && failed && (
            <p role="alert" className="text-danger">
              {completion.error}
            </p>
          )}
        </div>
      </div>

      <div className="focus-enter focus-enter-2 mt-10 flex w-full max-w-md flex-col gap-3">
        {saved ? (
          <>
            <Button size="lg" fullWidth onClick={onLogCommit}>
              Log commit
            </Button>
            <Button size="lg" variant="secondary" fullWidth onClick={onSaveOnly}>
              Save only
            </Button>
          </>
        ) : failed ? (
          <Button size="lg" fullWidth onClick={onRetrySave}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Try again
          </Button>
        ) : (
          <div className="rounded-input border border-border bg-surface/60 px-4 py-3 text-sm text-muted">
            Your session will be ready in a moment.
          </div>
        )}
      </div>

      <div className="focus-enter focus-enter-3 mt-6">
        <button
          type="button"
          onClick={onStartAnother}
          className="inline-flex min-h-11 items-center justify-center rounded-input px-3 text-sm text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Start another
        </button>
      </div>
    </div>
  )
}

export default FocusComplete
