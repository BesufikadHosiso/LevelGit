import { useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ImagePlus, RefreshCw } from 'lucide-react'
import Button from '../ui/Button'
import Card from '../ui/Card'
import Input from '../ui/Input'
import {
  useUpdateProfile,
  useUploadAvatar,
  useSyncGithub,
} from '../../features/profile/queries'

const githubPattern = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/

const schema = z.object({
  username: z
    .string()
    .trim()
    .min(3, 'At least 3 characters.')
    .max(24, 'At most 24 characters.')
    .regex(/^[a-z0-9_]+$/, 'Use lowercase letters, numbers, and underscores only.'),
  display_name: z.string().trim().max(80, 'Keep it under 80 characters.'),
  bio: z.string().trim().max(280, 'Keep it under 280 characters.'),
  goal: z.string().trim().max(280, 'Keep it under 280 characters.'),
  github_username: z
    .string()
    .trim()
    .refine((value) => !value || githubPattern.test(value), 'Enter a valid GitHub username.'),
  is_public: z.boolean(),
})

function initialsFor(profile) {
  const source = profile?.display_name || profile?.username || 'LevelGit'
  const parts = source.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0] || ''}${parts[parts.length - 1][0] || ''}`.toUpperCase()
}

const ProfileForm = ({ profile, refreshProfile }) => {
  const inputRef = useRef(null)
  const [avatarFailed, setAvatarFailed] = useState(false)
  const [status, setStatus] = useState('')
  const [formError, setFormError] = useState('')
  const [syncMessage, setSyncMessage] = useState('')
  const [isPublic, setIsPublic] = useState(Boolean(profile?.is_public))
  const [githubValue, setGithubValue] = useState(profile?.github_username ?? '')

  const updateProfile = useUpdateProfile(profile?.id)
  const uploadAvatar = useUploadAvatar(profile?.id)
  const syncGithub = useSyncGithub()

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      username: profile?.username ?? '',
      display_name: profile?.display_name ?? '',
      bio: profile?.bio ?? '',
      goal: profile?.goal ?? '',
      github_username: profile?.github_username ?? '',
      is_public: Boolean(profile?.is_public),
    },
  })

  const avatarUrl = profile?.avatar_url

  const onSubmit = async (values) => {
    setStatus('')
    setFormError('')
    try {
      await updateProfile.mutateAsync(values)
      await refreshProfile()
      setIsPublic(values.is_public)
      setGithubValue(values.github_username)
      setStatus('Profile saved.')
    } catch (error) {
      if (error?.code === '23505') {
        setError('username', {
          type: 'manual',
          message: 'That username is already taken. Try another.',
        })
      } else {
        setFormError(error?.message || 'The profile could not be saved.')
      }
    }
  }

  const onAvatarChange = async (event) => {
    const input = event.target
    const file = input.files?.[0]
    if (!file) return
    setStatus('')
    setFormError('')
    try {
      const url = await uploadAvatar.mutateAsync({ file, previousUrl: avatarUrl })
      await updateProfile.mutateAsync({ avatar_url: url })
      await refreshProfile()
      setAvatarFailed(false)
      setStatus('Image uploaded.')
    } catch (error) {
      setFormError(error?.message || 'The image could not be uploaded.')
    } finally {
      input.value = ''
    }
  }

  const onSync = async () => {
    setSyncMessage('')
    setFormError('')
    const clean = githubValue.trim()
    if (clean && !githubPattern.test(clean)) {
      setError('github_username', {
        type: 'manual',
        message: 'Enter a valid GitHub username.',
      })
      return
    }
    try {
      if (clean !== (profile?.github_username || '')) {
        await updateProfile.mutateAsync({ github_username: clean || null })
        await refreshProfile()
        setGithubValue(clean)
      }
      const result = await syncGithub.mutateAsync()
      if (result?.rateLimited) {
        setSyncMessage(`Sync limited. Try again in ${result.retryAfterSeconds ?? 60} seconds.`)
      } else {
        setSyncMessage(`Synced ${result?.totalContributions ?? 0} contributions.`)
      }
    } catch (error) {
      setFormError(error?.message || 'GitHub activity could not be synced.')
    }
  }

  const saving = updateProfile.isPending || uploadAvatar.isPending

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <Card className="p-5 sm:p-6">
        <h2 className="text-base font-semibold text-ink">Profile</h2>
        <p className="mt-1 text-sm leading-relaxed text-muted">
          This is the name and handle shown on your public profile.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-4">
          {avatarUrl && !avatarFailed ? (
            <img
              src={avatarUrl}
              alt="Current profile avatar"
              width={64}
              height={64}
              onError={() => setAvatarFailed(true)}
              className="h-16 w-16 rounded-full border border-border object-cover"
            />
          ) : (
            <span
              className="flex h-16 w-16 items-center justify-center rounded-full border border-border bg-surface-2 text-base font-semibold text-ink"
              aria-hidden="true"
            >
              {initialsFor(profile)}
            </span>
          )}
          <div>
            <input
              ref={inputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="sr-only"
              tabIndex={-1}
              aria-hidden="true"
              onChange={onAvatarChange}
            />
            <Button
              type="button"
              onClick={() => inputRef.current?.click()}
              loading={uploadAvatar.isPending}
            >
              <ImagePlus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              Upload image
            </Button>
            <p className="mt-1.5 text-xs text-muted">PNG, JPEG, WebP, or GIF · up to 2 MB.</p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Input
            label="Username"
            autoComplete="username"
            hint="Your public link is /u/username."
            error={errors.username?.message}
            {...register('username', {
              setValueAs: (value) =>
                typeof value === 'string' ? value.trim().toLowerCase() : value,
            })}
          />
          <Input
            label="Display name"
            autoComplete="name"
            error={errors.display_name?.message}
            {...register('display_name')}
          />
          <Input
            label="Bio"
            textarea
            rows={2}
            placeholder="What are you learning?"
            error={errors.bio?.message}
            {...register('bio')}
          />
          <Input
            label="Learning goal"
            textarea
            rows={2}
            placeholder="What are you working toward?"
            error={errors.goal?.message}
            {...register('goal')}
          />
        </div>
      </Card>

      <Card className="p-5 sm:p-6">
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            className="mt-0.5 h-4 w-4 accent-[var(--accent)]"
            {...register('is_public', {
              onChange: (event) => setIsPublic(event.target.checked),
            })}
          />
          <span>
            <span className="block text-sm font-medium text-ink">Make my profile public</span>
            <span className="mt-1 block text-sm leading-relaxed text-muted">
              {isPublic
                ? 'Visitors can see your commits, skill levels, momentum, and contribution graph.'
                : 'Only you can see your journal. Turn this on when you are ready to share.'}
            </span>
          </span>
        </label>
      </Card>

      <Card className="p-5 sm:p-6">
        <h2 className="text-base font-semibold text-ink">GitHub</h2>
        <p className="mt-1 text-sm leading-relaxed text-muted">
          Import public activity into your contribution graph. Sync is limited to once every 15
          minutes.
        </p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end">
          <Input
            label="GitHub username"
            placeholder="octocat"
            containerClassName="flex-1"
            error={errors.github_username?.message}
            {...register('github_username', {
              setValueAs: (value) => (typeof value === 'string' ? value.trim() : value),
              onChange: (event) => setGithubValue(event.target.value),
            })}
          />
          <Button type="button" onClick={onSync} loading={syncGithub.isPending}>
            <RefreshCw className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            Sync now
          </Button>
        </div>
        {syncMessage && (
          <p className="mt-3 text-sm text-muted" role="status" aria-live="polite">
            {syncMessage}
          </p>
        )}
      </Card>

      {formError && (
        <p role="alert" className="rounded-input border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
          {formError}
        </p>
      )}
      {status && (
        <p role="status" aria-live="polite" className="text-sm text-moss">
          {status}
        </p>
      )}

      <div className="flex justify-end">
        <Button type="submit" loading={saving} disabled={saving}>
          Save profile
        </Button>
      </div>
    </form>
  )
}

export default ProfileForm
