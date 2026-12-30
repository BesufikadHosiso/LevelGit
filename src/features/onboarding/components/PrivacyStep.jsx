import { Check, Globe, Lock } from 'lucide-react'

const VISIBILITY_OPTIONS = [
  {
    value: false,
    title: 'Private',
    description: 'Your profile and learning activity stay hidden from other people.',
    Icon: Lock,
  },
  {
    value: true,
    title: 'Public',
    description: 'Anyone with your profile link can see the public details and activity shown on your profile.',
    Icon: Globe,
  },
]

const PrivacyStep = ({
  isPublic = false,
  onVisibilityChange,
  displayName = '',
  username = '',
  goal = '',
}) => (
  <section aria-labelledby="privacy-step-title" className="w-full">
    <div className="space-y-2">
      <h1
        id="privacy-step-title"
        className="font-display text-3xl font-semibold leading-tight tracking-[-0.035em] text-ink sm:text-[2rem]"
      >
        Who can see your profile?
      </h1>
      <p className="max-w-prose text-base leading-relaxed text-muted">
        You decide how much of your learning journey to share.
      </p>
    </div>

    <fieldset className="mt-8 space-y-3">
      <legend className="sr-only">Profile visibility</legend>
      {VISIBILITY_OPTIONS.map(({ value, title, description, Icon }) => {
        const selected = isPublic === value

        return (
          <label
            key={title}
            className={`block min-h-24 cursor-pointer rounded-card border p-5 transition-colors duration-150 ease-standard ${
              selected
                ? 'border-accent bg-accent-soft'
                : 'border-border bg-surface hover:border-border-strong'
            }`}
          >
            <input
              type="radio"
              name="profile-visibility"
              value={String(value)}
              checked={selected}
              onChange={() => onVisibilityChange?.(value)}
              className="peer sr-only"
            />
            <span className="flex items-start gap-3">
              <Icon className="mt-0.5 h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-3">
                  <span className="text-base font-semibold text-ink">{title}</span>
                  {selected && <Check className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" />}
                </span>
                <span className="mt-1 block text-sm leading-relaxed text-muted">{description}</span>
              </span>
            </span>
          </label>
        )
      })}
    </fieldset>

    <aside
      aria-label="Profile preview"
      className="mt-8 border-t border-border pt-6"
    >
      <h2 className="text-sm font-semibold text-ink">Profile preview</h2>
      <div className="mt-4 flex items-start gap-3">
        <div
          aria-hidden="true"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface-2 text-sm font-semibold text-ink"
        >
          {(displayName.trim() || username.trim() || 'L').slice(0, 1).toUpperCase()}
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-ink">{displayName.trim() || 'Your name'}</p>
          <p className="break-all font-mono text-xs text-muted">
            @{username.trim() || 'yourhandle'}
          </p>
          {goal.trim() && (
            <p className="mt-2 text-sm leading-relaxed text-muted">{goal.trim()}</p>
          )}
        </div>
      </div>
    </aside>
  </section>
)

export default PrivacyStep
