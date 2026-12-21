import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, LogOut, Pencil, Plus, Trash2, X } from 'lucide-react'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import FormDialog from '../components/ui/FormDialog'
import Input from '../components/ui/Input'
import ProfileForm from '../components/settings/ProfileForm'
import SharePanel from '../components/settings/SharePanel'
import { useAuth } from '../app/useAuth'
import { useDeleteAccount } from '../features/profile/queries'
import { usePageTitle } from '../lib/usePageTitle'

function initialsFor(profile) {
  const source = profile?.display_name || profile?.username || 'LevelGit'
  const parts = source.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0] || ''}${parts[parts.length - 1][0] || ''}`.toUpperCase()
}

const Profile = () => {
  usePageTitle('Profile · LevelGit')
  const navigate = useNavigate()
  const { profile, refreshProfile, signOut } = useAuth()
  const deleteAccount = useDeleteAccount()
  const [isEditing, setIsEditing] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [confirmation, setConfirmation] = useState('')
  const [error, setError] = useState('')

  const onSignOut = async () => {
    await signOut()
    navigate('/', { replace: true })
  }

  const closeDelete = () => {
    if (deleteAccount.isPending) return
    setIsDeleteOpen(false)
    setConfirmation('')
    setError('')
  }

  const onDelete = async (event) => {
    event.preventDefault()
    if (confirmation !== 'DELETE') return
    setError('')
    try {
      await deleteAccount.mutateAsync()
      setIsDeleteOpen(false)
      await signOut()
      navigate('/', { replace: true })
    } catch (caught) {
      setError(caught?.message || 'The account could not be deleted. Try again.')
    }
  }

  return (
    <div className="space-y-8">
      <header className="max-w-2xl">
        <Link
          to="/settings"
          className="inline-flex min-h-11 items-center gap-2 rounded-input text-sm font-medium text-muted transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          Settings
        </Link>
        <div className="mt-3 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-headline font-semibold text-ink">{isEditing ? 'Edit profile' : 'Profile'}</h1>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              {isEditing
                ? 'Update your name, bio, visibility, and GitHub sync.'
                : 'Manage your profile, sharing, and account.'}
            </p>
          </div>
          {profile && (
            <button
              type="button"
              onClick={() => setIsEditing((value) => !value)}
              aria-pressed={isEditing}
              aria-label={isEditing ? 'Close profile editor' : 'Edit profile'}
              title={isEditing ? 'Close' : 'Edit profile'}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-input border border-border bg-surface text-muted transition-colors duration-150 hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {isEditing ? (
                <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <Pencil className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              )}
            </button>
          )}
        </div>
      </header>

      {!profile ? (
        <Card className="max-w-2xl p-5 sm:p-6">
          <p className="text-sm leading-relaxed text-muted">Your profile is still loading.</p>
        </Card>
      ) : isEditing ? (
        <div className="max-w-2xl">
          <ProfileForm profile={profile} refreshProfile={refreshProfile} />
        </div>
      ) : (
        <>
          <Card className="max-w-2xl p-5 sm:p-6">
            <div className="flex items-center gap-4">
              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt=""
                  width={64}
                  height={64}
                  loading="lazy"
                  decoding="async"
                  className="h-16 w-16 shrink-0 rounded-full border border-border object-cover"
                />
              ) : (
                <span
                  className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-border bg-surface-2 text-lg font-semibold text-ink"
                  aria-hidden="true"
                >
                  {initialsFor(profile)}
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-lg font-semibold text-ink">
                  {profile?.display_name || profile?.username || 'Your profile'}
                </p>
                <p className="mt-0.5 truncate text-sm text-muted">
                  {profile?.username ? `@${profile.username}` : 'Your LevelGit account'}
                </p>
                {profile?.bio && (
                  <p className="mt-2 text-sm leading-relaxed text-muted">{profile.bio}</p>
                )}
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm">
              <p className="text-muted">
                <span className="font-medium text-ink">Visibility:</span>{' '}
                {profile?.is_public ? 'Public' : 'Private'}
              </p>
              <p className="text-muted">
                <span className="font-medium text-ink">GitHub:</span>{' '}
                {profile?.github_username ? `@${profile.github_username}` : 'Not connected'}
              </p>
            </div>
          </Card>

          <div className="max-w-2xl">
            <SharePanel profile={profile} />
          </div>

          <section className="max-w-2xl space-y-3" aria-labelledby="profiles-heading">
            <div>
              <h2 id="profiles-heading" className="text-base font-semibold text-ink">Profiles</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                Switch between profiles or add another account.
              </p>
            </div>
            <Card padded={false} className="overflow-hidden">
              <div className="flex items-center gap-4 border-b border-border p-4 sm:p-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-accent/30 bg-accent/10 text-sm font-semibold text-accent" aria-hidden="true">
                  {initialsFor(profile)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">
                    {profile?.display_name || profile?.username || 'Current profile'}
                  </p>
                  <p className="truncate text-xs text-muted">
                    {profile?.username ? `@${profile.username}` : 'Signed in'}
                  </p>
                </div>
                <span className="shrink-0 rounded-full border border-border bg-surface-2 px-2.5 py-1 text-xs font-medium text-muted">
                  Current
                </span>
              </div>
              <div className="p-4 sm:p-5">
                <button
                  type="button"
                  disabled
                  className="inline-flex min-h-11 w-full items-center justify-between gap-3 rounded-input border border-dashed border-border px-4 text-left text-sm text-muted disabled:cursor-not-allowed disabled:opacity-70"
                  aria-disabled="true"
                  title="Profile switching is coming soon"
                >
                  <span className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-surface-2">
                      <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block font-medium text-ink/70">Add another account</span>
                      <span className="block text-xs text-muted">Profile switching is coming soon.</span>
                    </span>
                  </span>
                  <span className="shrink-0 rounded-full bg-surface-2 px-2 py-1 text-[11px] font-medium text-muted">
                    Coming soon
                  </span>
                </button>
              </div>
            </Card>
          </section>

          <section className="max-w-2xl space-y-3" aria-labelledby="session-heading">
            <div>
              <h2 id="session-heading" className="text-base font-semibold text-ink">Session</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                Sign out on this device when you&apos;re done.
              </p>
            </div>
            <Card className="p-5 sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-ink">Sign out</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted">
                    You can sign back in anytime. Your data stays safe.
                  </p>
                </div>
                <Button variant="secondary" onClick={onSignOut} className="sm:shrink-0">
                  <LogOut className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  Sign out
                </Button>
              </div>
            </Card>
          </section>

          <section className="max-w-2xl space-y-3" aria-labelledby="danger-heading">
            <div>
              <h2 id="danger-heading" className="text-base font-semibold text-danger">Danger zone</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                Permanent actions that remove your account and data.
              </p>
            </div>
            <Card className="border-danger/20 p-5 sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-ink">Delete account</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted">
                    Permanently remove your profile, commits, skills, paths, focus sessions, and avatars. This cannot be undone.
                  </p>
                </div>
                <Button variant="danger" onClick={() => setIsDeleteOpen(true)} className="sm:shrink-0">
                  <Trash2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  Delete account
                </Button>
              </div>
            </Card>
          </section>
        </>
      )}

      <FormDialog
        isOpen={isDeleteOpen}
        onClose={closeDelete}
        title="Delete account?"
        description="This permanently removes your profile, commits, skills, paths, focus sessions, and avatars. It cannot be undone."
      >
        <form onSubmit={onDelete} className="space-y-4">
          <Input
            label="Type DELETE to confirm"
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            autoComplete="off"
            data-autofocus
            hint="Your public profile link will stop working immediately."
          />
          {error && (
            <p role="alert" className="text-sm text-danger">
              {error}
            </p>
          )}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="secondary" onClick={closeDelete}>
              Cancel
            </Button>
            <Button type="submit" variant="danger" disabled={confirmation !== 'DELETE'} loading={deleteAccount.isPending}>
              Confirm delete
            </Button>
          </div>
        </form>
      </FormDialog>
    </div>
  )
}

export default Profile
