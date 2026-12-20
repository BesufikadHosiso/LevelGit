import { ChevronRight, Monitor, Moon, Sun } from 'lucide-react'
import { Link } from 'react-router-dom'
import Card from '../components/ui/Card'
import DangerZone from '../components/settings/DangerZone'
import { useAuth } from '../app/useAuth'
import { useTheme } from '../app/useTheme'
import { usePageTitle } from '../lib/usePageTitle'

const THEME_OPTIONS = [
  { value: 'system', label: 'System', icon: Monitor },
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
]

function initialsFor(profile) {
  const source = profile?.display_name || profile?.username || 'LevelGit'
  const parts = source.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0] || ''}${parts[parts.length - 1][0] || ''}`.toUpperCase()
}

const Settings = () => {
  usePageTitle('Settings · LevelGit')
  const { profile } = useAuth()
  const { theme, preference, setPreference } = useTheme()

  return (
    <div className="space-y-8">
      <header className="max-w-2xl">
        <h1 className="text-headline font-semibold text-ink">Settings</h1>
        <p className="mt-3 text-base leading-relaxed text-muted sm:text-lg">
          Manage your profile, appearance, and account.
        </p>
      </header>

      <Card padded={false} className="max-w-2xl overflow-hidden">
        <Link
          to="/settings/profile"
          className="group flex min-h-11 items-center gap-4 p-4 transition-colors duration-150 hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:p-5"
        >
          {profile?.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt=""
              width={56}
              height={56}
              className="h-14 w-14 shrink-0 rounded-full border border-border object-cover"
            />
          ) : (
            <span
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-border bg-surface-2 text-base font-semibold text-ink"
              aria-hidden="true"
            >
              {initialsFor(profile)}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-base font-semibold text-ink">
              {profile?.display_name || profile?.username || 'Your profile'}
            </p>
            <p className="mt-0.5 truncate text-sm text-muted">
              {profile?.username ? `@${profile.username}` : 'Profile details, GitHub sync, and sharing'}
            </p>
          </div>
          <span className="flex shrink-0 items-center gap-1 text-sm font-medium text-muted">
            <span className="hidden sm:inline">Edit profile</span>
            <ChevronRight
              className="h-5 w-5 transition-transform duration-150 group-hover:translate-x-0.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </span>
        </Link>
      </Card>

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
