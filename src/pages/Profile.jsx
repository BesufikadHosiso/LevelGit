import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, LogOut, MoreHorizontal, Pencil, Share2, Trash2, UserRoundPlus } from 'lucide-react'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import FormDialog from '../components/ui/FormDialog'
import Input from '../components/ui/Input'
import ProfileForm from '../components/settings/ProfileForm'
import SharePanel from '../components/settings/SharePanel'
import { useAuth } from '../app/useAuth'
import { useDeleteAccount } from '../features/profile/queries'
import { usePageTitle } from '../lib/usePageTitle'
import { useToast } from '../components/ui/useToast'
import { buildReferralUrl } from '../lib/referral'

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
  const toast = useToast()
  const [isEditing, setIsEditing] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [confirmation, setConfirmation] = useState('')
  const [error, setError] = useState('')
  const menuRef = useRef(null)

  const baseUrl = (import.meta.env.VITE_APP_URL || window.location.origin).replace(/\/$/, '')
  const profileUrl = profile?.username ? `${baseUrl}/u/${profile.username}` : ''
  const referralUrl = profile?.username ? buildReferralUrl(profile.username, baseUrl) : baseUrl

  const shareOrCopy = async ({ title, text, url, privateBlocked }) => {
    if (privateBlocked) {
      toast.info('Make your profile public in Edit profile to share it.')
      return
    }
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url })
        return
      } catch (caught) {
        if (caught?.name === 'AbortError') return
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      toast.success('Link copied')
    } catch {
      toast.error('Could not share this link')
    }
  }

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
        <div className="flex items-center justify-between gap-4">
          <Link
            to="/settings"
            className="inline-flex min-h-11 items-center gap-2 rounded-input text-sm font-medium text-muted transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            Settings
          </Link>

          {profile && !isEditing && (
            <div className="relative shrink-0" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                aria-label="More options"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                title="More options"
                className="inline-flex h-11 w-11 items-center justify-center rounded-input text-muted transition-colors duration-150 hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <MoreHorizontal className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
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
                      void shareOrCopy({
                        title: `${profile?.display_name || profile?.username || 'LevelGit'} on LevelGit`,
                        text: 'Check out my LevelGit profile',
                        url: profileUrl,
                        privateBlocked: !profile?.is_public,
                      })
                    }}
                    className="flex min-h-11 w-full items-center gap-3 rounded-[8px] px-3 text-sm text-ink hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <Share2 className="h-4 w-4 text-muted" aria-hidden="true" />
                    Share profile
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false)
                      void shareOrCopy({
                        title: 'LevelGit',
                        text: 'Track your learning momentum with LevelGit',
                        url: referralUrl,
                        privateBlocked: false,
                      })
                    }}
                    className="flex min-h-11 w-full items-center gap-3 rounded-[8px] px-3 text-sm text-ink hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <UserRoundPlus className="h-4 w-4 text-muted" aria-hidden="true" />
                    Share LevelGit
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
          )}
        </div>
      </header>

      {!profile ? (
        <Card className="max-w-2xl p-6 sm:p-8">
          <p className="text-sm leading-relaxed text-muted">Your profile is still loading.</p>
        </Card>
      ) : isEditing ? (
        <div className="max-w-2xl">
          <ProfileForm profile={profile} refreshProfile={refreshProfile} />
        </div>
      ) : (
        <>
          <Card className="max-w-2xl p-6 sm:p-8">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt=""
                  width={88}
                  height={88}
                  loading="lazy"
                  decoding="async"
                  className="h-20 w-20 shrink-0 rounded-full border border-border object-cover sm:h-[88px] sm:w-[88px]"
                />
              ) : (
                <span
                  className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border border-border bg-surface-2 text-2xl font-semibold text-ink sm:h-[88px] sm:w-[88px]"
                  aria-hidden="true"
                >
                  {initialsFor(profile)}
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-[28px] font-semibold tracking-tight text-ink break-words">
                  {profile?.display_name || profile?.username || 'Your profile'}
                </p>
                <p className="mt-1 text-[15px] text-muted break-words">
                  {profile?.username ? `@${profile.username}` : 'Your LevelGit account'}
                </p>
                {profile?.bio && (
                  <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted">
                    {profile.bio}
                  </p>
                )}
              </div>
            </div>

            <dl className="mt-8 grid gap-x-8 gap-y-6 border-t border-border pt-6 sm:grid-cols-2">
              <div className="min-w-0">
                <dt className="text-[13px] font-medium text-muted">Visibility</dt>
                <dd className="mt-2 text-[15px] font-medium text-ink">
                  {profile?.is_public ? 'Public' : 'Private'}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-[13px] font-medium text-muted">GitHub</dt>
                <dd className="mt-2 text-[15px] font-medium text-ink break-words">
                  {profile?.github_username ? `@${profile.github_username}` : 'Not connected'}
                </dd>
              </div>
            </dl>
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
