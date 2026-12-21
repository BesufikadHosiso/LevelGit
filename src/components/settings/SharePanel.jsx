import { useState } from 'react'
import Card from '../ui/Card'
import CopyButton from '../ui/CopyButton'
import { buildReferralUrl } from '../../lib/referral'

const SharePanel = ({ profile }) => {
  const [widgetFailed, setWidgetFailed] = useState(false)
  const origin = import.meta.env.VITE_APP_URL || window.location.origin
  const baseUrl = origin.replace(/\/$/, '')
  const profileUrl = `${baseUrl}/u/${profile.username}`
  const referralUrl = buildReferralUrl(profile.username, baseUrl)
  const widgetUrl = `${baseUrl}/api/widget/${profile.username}.svg`
  const snippet = `[![LevelGit progress](${widgetUrl})](${profileUrl})`
  const isPublic = Boolean(profile?.is_public)

  return (
    <Card className="space-y-6 p-5 sm:p-6">
      <div>
        <h2 className="text-base font-semibold text-ink">Share</h2>
        <p className="mt-1 text-sm leading-relaxed text-muted">
          Share your profile link or invite someone to LevelGit.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="min-w-0 rounded-input border border-border bg-surface-2 p-4">
          <p className="text-sm font-medium text-ink">Public profile</p>
          <p className="mt-1 break-all font-mono text-xs text-muted">{profileUrl}</p>
          {isPublic ? (
            <div className="mt-3">
              <CopyButton value={profileUrl} label="Copy link" />
            </div>
          ) : (
            <p className="mt-3 text-xs leading-relaxed text-muted">
              Your profile is private. Turn on “Make my profile public” in Edit profile to share this link.
            </p>
          )}
        </div>

        <div className="min-w-0 rounded-input border border-border bg-surface-2 p-4">
          <p className="text-sm font-medium text-ink">Referral link</p>
          <p className="mt-1 break-all font-mono text-xs text-muted">{referralUrl}</p>
          <div className="mt-3">
            <CopyButton value={referralUrl} label="Copy link" />
          </div>
        </div>
      </div>

      <div className="rounded-input border border-border bg-surface-2 p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-medium text-ink">GitHub README badge</p>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              Optional. Adds a small live LevelGit progress image to your GitHub profile README. You don&apos;t need this unless you want to show your progress on GitHub.
            </p>
          </div>
          {!isPublic && (
            <span className="shrink-0 rounded-full border border-border bg-surface px-2.5 py-1 text-xs font-medium text-muted">
              Requires public profile
            </span>
          )}
        </div>

        {isPublic ? (
          <div className="mt-4 grid gap-5 sm:grid-cols-[180px_minmax(0,1fr)] sm:items-start">
            <div className="rounded-input border border-border bg-surface p-3">
              {!widgetFailed ? (
                <img
                  src={widgetUrl}
                  alt={`LevelGit README badge for ${profile.username}`}
                  width="460"
                  height="200"
                  loading="lazy"
                  onError={() => setWidgetFailed(true)}
                  className="h-auto w-full rounded-input"
                />
              ) : (
                <div className="flex min-h-[78px] items-center justify-center rounded-input bg-surface-2 px-3 py-4 text-center text-xs leading-relaxed text-muted">
                  Badge preview unavailable here. It will work after deploy when your profile is public.
                </div>
              )}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-[0.12em] text-muted">Markdown snippet</p>
              <pre className="mt-2 overflow-x-auto rounded-input border border-border bg-surface p-3 font-mono text-xs leading-relaxed text-ink">
                <code>{snippet}</code>
              </pre>
              <div className="mt-3">
                <CopyButton value={snippet} label="Copy snippet" />
              </div>
            </div>
          </div>
        ) : (
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Make your profile public to enable the badge and preview.
          </p>
        )}
      </div>
    </Card>
  )
}

export default SharePanel
