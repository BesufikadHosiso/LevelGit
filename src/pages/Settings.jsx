import { Monitor, Moon, Sun } from 'lucide-react'
import Card from '../components/ui/Card'
import DangerZone from '../components/settings/DangerZone'
import ProfileForm from '../components/settings/ProfileForm'
import SharePanel from '../components/settings/SharePanel'
import { useAuth } from '../app/useAuth'
import { useTheme } from '../app/useTheme'
import { usePageTitle } from '../lib/usePageTitle'

const THEME_OPTIONS = [
  { value: 'system', label: 'System', icon: Monitor },
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
]

const Settings = () => {
  usePageTitle('Settings · LevelGit')
  const { profile, refreshProfile } = useAuth()
  const { theme, preference, setPreference } = useTheme()

  return (
    <div className="space-y-8">
      <header className="max-w-2xl">
        <h1 className="text-headline font-semibold text-ink">Settings</h1>
        <p className="mt-3 text-base leading-relaxed text-muted sm:text-lg">
          Profile, visibility, GitHub sync, sharing, and appearance.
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

      <Card className="max-w-2xl p-5 sm:p-6">
        <div>
          <h2 className="text-base font-semibold text-ink">Appearance</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            Choose how LevelGit looks on this device. System follows your device&apos;s light or
            dark setting.
          </p>
        </div>

        <fieldset className="mt-5">
          <legend className="sr-only">Color theme</legend>
          <div className="grid grid-cols-1 gap-1 rounded-card border border-border bg-surface-2 p-1 sm:grid-cols-3">
            {THEME_OPTIONS.map((option) => {
              const Icon = option.icon
              return (
                <label key={option.value} className="relative cursor-pointer">
                  <input
                    type="radio"
                    name="theme-preference"
                    value={option.value}
                    checked={preference === option.value}
                    onChange={() => setPreference(option.value)}
                    className="peer sr-only"
                  />
                  <span className="flex min-h-11 items-center justify-center gap-2 rounded-input border border-transparent px-3 text-sm font-medium text-muted transition-colors duration-150 peer-checked:border-border peer-checked:bg-surface peer-checked:text-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                    <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    {option.label}
                  </span>
                </label>
              )
            })}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted" aria-live="polite">
            {preference === 'system'
              ? `Following your device: ${theme === 'dark' ? 'Dark' : 'Light'}.`
              : `${preference === 'dark' ? 'Dark' : 'Light'} theme is on for this device.`}
          </p>
        </fieldset>
      </Card>

      <div className="max-w-2xl">
        <DangerZone />
      </div>
    </div>
  )
}

export default Settings
