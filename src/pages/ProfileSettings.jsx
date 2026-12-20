import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import Card from '../components/ui/Card'
import ProfileForm from '../components/settings/ProfileForm'
import SharePanel from '../components/settings/SharePanel'
import { useAuth } from '../app/useAuth'
import { usePageTitle } from '../lib/usePageTitle'

const ProfileSettings = () => {
  usePageTitle('Profile · LevelGit')
  const { profile, refreshProfile } = useAuth()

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
        <h1 className="mt-3 text-headline font-semibold text-ink">Profile</h1>
        <p className="mt-3 text-base leading-relaxed text-muted sm:text-lg">
          Edit your profile, control visibility, sync GitHub, and share your page.
        </p>
      </header>

      {profile ? (
        <>
          <ProfileForm profile={profile} refreshProfile={refreshProfile} />
          <SharePanel profile={profile} />
        </>
      ) : (
        <Card className="max-w-2xl p-5 sm:p-6">
          <p className="text-sm leading-relaxed text-muted">Your profile is still loading.</p>
        </Card>
      )}
    </div>
  )
}

export default ProfileSettings
