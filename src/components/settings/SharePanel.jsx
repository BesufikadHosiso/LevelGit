import { useState } from 'react'
import Card from '../ui/Card'
import CopyButton from '../ui/CopyButton'

const SharePanel = ({ profile }) => {
  const [widgetFailed, setWidgetFailed] = useState(false)
  const origin = import.meta.env.VITE_APP_URL || window.location.origin
  const baseUrl = origin.replace(/\/$/, '')
  const profileUrl = `${baseUrl}/u/${profile.username}`
  const widgetUrl = `${baseUrl}/api/widget/${profile.username}.svg`
  const snippet = `[![LevelGit progress](${widgetUrl})](${profileUrl})`
  const isPublic = Boolean(profile?.is_public)

  return (
    <Card className="max-w-2xl p-6 sm:p-8">
      <div className="max-w-xl">
        <h2 className="text-[20px] font-semibold tracking-tight text-ink">GitHub README badge</h2>
        <p className="mt-2 text-[15px] leading-relaxed text-muted">
          Add a live LevelGit badge to your GitHub profile README.
        </p>
      </div>

      {isPublic ? (
        <>
          <div className="mt-6 overflow-x-auto rounded-[12px] border border-border bg-surface-2 p-4">
            {widgetFailed ? (
              <p className="text-[13px] leading-relaxed text-muted">
                Badge preview unavailable. You can still copy the snippet below.
              </p>
            ) : (
              <img
                src={widgetUrl}
                alt={`LevelGit progress badge for ${profile.username}`}
                width={420}
                height={120}
                loading="lazy"
                decoding="async"
                className="h-auto max-w-full"
                onError={() => setWidgetFailed(true)}
              />
            )}
          </div>

          <div className="mt-6 border-t border-border pt-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <p className="text-[15px] font-medium text-ink">Markdown snippet</p>
                <p className="mt-1 text-[13px] leading-relaxed text-muted">
                  Paste this into your README.
                </p>
              </div>
              <CopyButton
                value={snippet}
                label="Copy snippet"
                variant="secondary"
                size="sm"
                className="w-full sm:w-auto"
              />
            </div>
            <pre className="mt-4 overflow-x-auto rounded-[12px] border border-border bg-surface-2 p-4 text-[13px] leading-relaxed text-ink">
              <code>{snippet}</code>
            </pre>
          </div>
        </>
      ) : (
        <div className="mt-6 rounded-[12px] border border-border bg-surface-2 p-4">
          <p className="text-[15px] font-medium text-ink">Public profile required</p>
          <p className="mt-2 text-[13px] leading-relaxed text-muted">
            Make your profile public in Edit profile to enable the README badge and public share link.
          </p>
        </div>
      )}
    </Card>
  )
}

export default SharePanel
