import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, LogOut, MoreVertical, Pencil, Trash2 } from 'lucide-react'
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
  const [menuOpen, setMenuOpen] = useState(false)
  const [confirmation, setConfirmation] = useState('')
  const [error, setError] = useState('')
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
          {profile && !isEditing && (
            <div className="relative shrink-0" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                aria-label="More options"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                title="More options"
                className="inline-flex h-11 w-11 items-center justify-center rounded-input border border-border bg-surface text-muted transition-colors duration-150 hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <MoreVertical className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              </button>
              {menuOpen && (
                <div
                  role="menu"
                  aria-label="Profile options"
                  className="absolute right-0 top-full z-20 mt-2 min-w-48 rounded-[12px] border border-border bg-surface p-1.5 shadow-popover"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false)
                      setIsEditing(true)
                    }}
                    className="flex min-h-11 w-full items-center gap-3 rounded-[8px] px-3 text-sm text-ink hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <Pencil className="h-4 w-4 text-muted" aria-hidden="true" />
                    Edit profile
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false)
                      void onSignOut()
                    }}
                    className="flex min-h-11 w-full items-center gap-3 rounded-[8px] px-3 text-sm text-ink hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <LogOut className="h-4 w-4 text-muted" aria-hidden="true" />
                    Sign out
                  </button>
                  <div className="my-1 h-px bg-border" role="separator" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false)
                      setIsDeleteOpen(true)
                    }}
                    className="flex min-h-11 w-full items-center gap-3 rounded-[8px] px-3 text-sm text-danger hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    Delete account
                  </button>
                </div>
              )}
            </div>
          )}
          {profile && isEditing && (
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="inline-flex min-h-11 shrink-0 items-center rounded-input px-3 text-sm font-medium text-muted transition-colors duration-150 hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Done
            </button>
          )}        </div>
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
