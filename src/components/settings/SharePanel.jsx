import Card from '../ui/Card'
import CopyButton from '../ui/CopyButton'
import { buildReferralUrl } from '../../lib/referral'

const SharePanel = ({ profile }) => {
  const origin = import.meta.env.VITE_APP_URL || window.location.origin
  const baseUrl = origin.replace(/\/$/, '')
  const profileUrl = `${baseUrl}/u/${profile.username}`
  const referralUrl = buildReferralUrl(profile.username, baseUrl)
  const widgetUrl = `${baseUrl}/api/widget/${profile.username}.svg`
  const snippet = `[![LevelGit progress](${widgetUrl})](${profileUrl})`

  return (
    <Card className="space-y-6 p-5 sm:p-6">
      <div>
        <h2 className="text-base font-semibold text-ink">Share</h2>
        <p className="mt-1 text-sm leading-relaxed text-muted">
          Invite people to follow your journal, or add a live progress badge to a README.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="min-w-0 rounded-input border border-border bg-surface-2 p-4">
          <p className="text-sm font-medium text-ink">Public profile</p>
          <p className="mt-1 break-all font-mono text-xs text-muted">{profileUrl}</p>
          <div className="mt-3">
            <CopyButton value={profileUrl} label="Copy link" />
          </div>
        </div>

        <div className="min-w-0 rounded-input border border-border bg-surface-2 p-4">
          <p className="text-sm font-medium text-ink">Referral link</p>
          <p className="mt-1 break-all font-mono text-xs text-muted">{referralUrl}</p>
          <div className="mt-3">
            <CopyButton value={referralUrl} label="Copy link" />
          </div>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-[180px_minmax(0,1fr)] sm:items-start">
        <div className="rounded-input border border-border bg-surface-2 p-3">
          <img
            src={widgetUrl}
            alt={`LevelGit README widget for ${profile.username}`}
            width="460"
            height="200"
            className="h-auto w-full rounded-input"
          />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-ink">README widget</p>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            The badge updates from your public commits and skills.
          </p>
          <pre className="mt-3 overflow-x-auto rounded-input border border-border bg-surface-2 p-3 font-mono text-xs leading-relaxed text-ink">
            <code>{snippet}</code>
          </pre>
          <div className="mt-3">
            <CopyButton value={snippet} label="Copy snippet" />
          </div>
        </div>
      </div>
    </Card>
  )
}

export default SharePanel
