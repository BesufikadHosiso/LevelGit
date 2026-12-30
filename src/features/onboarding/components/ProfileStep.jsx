import { Check, CircleAlert } from 'lucide-react'
import Input from '../../../components/ui/Input'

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
  username = '',
  goal = '',
  usernameStatus = 'idle',
  profileUrl = '',
}) => {
  const statusText = STATUS_COPY[usernameStatus]
  const statusIsPositive = usernameStatus === 'available'

  return (
    <section aria-labelledby="profile-step-title" className="w-full">
      <div className="space-y-2">
        <h1
          id="profile-step-title"
          className="font-display text-3xl font-semibold leading-tight tracking-[-0.035em] text-ink sm:text-[2rem]"
        >
          Let&apos;s set up your profile.
        </h1>
        <p className="max-w-prose text-base leading-relaxed text-muted">
          Choose a username and tell us where you&apos;re heading.
        </p>
      </div>

      <div className="mt-8 space-y-6">
        <div>
          <Input
            label="Username"
            placeholder="yourhandle"
            autoComplete="username"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck="false"
            hint="3–24 lowercase letters, numbers, and underscores."
            error={errors.username?.message}
            {...register('username')}
          />
          {statusText && usernameStatus !== 'idle' && (
            <p
              className={`mt-2 flex items-center gap-1.5 text-sm ${
                statusIsPositive ? 'text-moss' : usernameStatus === 'checking' ? 'text-muted' : 'text-danger'
              }`}
              role="status"
              aria-live="polite"
            >
              {statusIsPositive && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
              {usernameStatus === 'taken' && (
                <CircleAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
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
            label={
              <>
                What are you working toward? <span className="font-normal text-muted">(Optional)</span>
              </>
            }
            textarea
            rows={3}
            placeholder="e.g. Become a job-ready full-stack developer"
            error={errors.goal?.message}
            {...register('goal')}
          />
          <p className="mt-2 text-right text-xs text-muted" aria-live="polite">
            {goal.length}/280
          </p>
        </div>
      </div>
    </section>
  )
}

export default ProfileStep
