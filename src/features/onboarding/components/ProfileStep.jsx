import { Check, CircleAlert } from 'lucide-react'
import Input from '../../../components/ui/Input'
import Pill from '../../../components/ui/Pill'

const STATUS_COPY = {
  checking: 'Checking availability…',
  available: 'Available',
  taken: 'This username is already taken.',
  invalid: 'Use 3–24 lowercase letters, numbers, or underscores.',
  unavailable: 'Could not check availability. Try again.',
}

const ProfileStep = ({
  register,
  errors = {},
  goal = '',
  usernameStatus = 'idle',
  profileUrl = '',
  goalSuggestions = [],
  onGoalSuggestion,
  onUsernameKeyDown,
}) => {
  const statusText = STATUS_COPY[usernameStatus]
  const statusIsPositive = usernameStatus === 'available'

  return (
    <section aria-labelledby="profile-step-title" className="w-full">
      <div data-onboarding-stagger="1" className="space-y-2">
        <h1 id="profile-step-title" className="font-display text-3xl font-semibold leading-tight tracking-[-0.035em] text-ink sm:text-[2rem]">
          Let&apos;s set up your profile.
        </h1>
        <p className="max-w-prose text-base leading-relaxed text-muted">
          Choose a username and tell us where you&apos;re heading.
        </p>
      </div>
      <div data-onboarding-stagger="2" className="mt-8 space-y-6">
        <div>
          <Input
            label="Username"
            placeholder="yourhandle"
            autoComplete="username"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck="false"
            onKeyDown={onUsernameKeyDown}
            hint="3–24 lowercase letters, numbers, and underscores."
            error={errors.username?.message}
            {...register('username', {
              setValueAs: (value) => typeof value === 'string' ? value.trim().toLowerCase() : value,
            })}
          />
          {statusText && usernameStatus !== 'idle' && (
            <p className={`mt-2 flex items-center gap-1.5 text-sm ${statusIsPositive ? 'text-moss' : usernameStatus === 'checking' ? 'text-muted' : 'text-danger'}`} role="status" aria-live="polite">
              {statusIsPositive && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
              {(usernameStatus === 'taken' || usernameStatus === 'unavailable' || usernameStatus === 'invalid') && <CircleAlert className="h-4 w-4 shrink-0" aria-hidden="true" />}
              {statusText}
            </p>
          )}
          {profileUrl && (
            <p className="mt-2 break-all font-mono text-xs leading-relaxed text-muted">
              {profileUrl}
            </p>
          )}
        </div>
        <Input
          label="Display name"
          placeholder="How should we call you?"
          autoComplete="name"
          error={errors.display_name?.message}
          {...register('display_name')}
        />
        <div>
          <Input
            label={<>What are you working toward? <span className="font-normal text-muted">(Optional)</span></>}
            textarea
            rows={3}
            placeholder="e.g. Become a job-ready full-stack developer"
            hint="Tell us what you want to achieve as a developer."
            error={errors.goal?.message}
            {...register('goal')}
          />
          <div className="mt-2 flex items-center justify-between gap-3">
            <span className="text-xs text-muted">A goal helps keep your learning focused.</span>
            <span className="shrink-0 text-xs tabular-nums text-muted" aria-live="polite">{goal.length}/280</span>
          </div>
          {goalSuggestions.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {goalSuggestions.map((suggestion) => (
                <Pill
                  key={suggestion}
                  selected={goal.trim() === suggestion}
                  onClick={() => onGoalSuggestion?.(suggestion)}
                  className="onboarding-chip text-xs"
                >
                  {suggestion}
                </Pill>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
export default ProfileStep
