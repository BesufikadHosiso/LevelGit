import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, GitBranch } from 'lucide-react'
import CopyButton from '../ui/CopyButton'
import { buttonClasses } from '../../lib/buttonStyles'

function initialsFor(profile) {
  const source = profile?.display_name || profile?.username || 'LevelGit'
  const parts = source.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0] || ''}${parts[parts.length - 1][0] || ''}`.toUpperCase()
}

const ProfileHero = ({ profile, stats, shareUrl, wrappedHref, isSample = false }) => {
  const [avatarFailed, setAvatarFailed] = useState(false)
  const showAvatar = profile.avatar_url && !avatarFailed
  const handle = `@${profile.username}`

  return (
    <header className="overflow-hidden rounded-card border border-border bg-surface shadow-card">
      <div className="bg-graph-paper border-b border-border px-5 py-8 sm:px-8 sm:py-10">
        <div className="flex min-w-0 flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            {showAvatar ? (
              <img
                src={profile.avatar_url}
                alt=""
                width={72}
                height={72}
                loading="lazy"
                decoding="async"
                onError={() => setAvatarFailed(true)}
                className="h-16 w-16 shrink-0 rounded-full border border-border object-cover"
              />
            ) : (
              <span
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-border bg-bg text-lg font-semibold text-ink"
                aria-hidden="true"
              >
                {initialsFor(profile)}
              </span>
            )}
            <div className="min-w-0">
              <h1 className="text-2xl font-semibold tracking-tight text-ink break-words sm:text-3xl">
                {profile.display_name || handle}
              </h1>
              <p className="mt-1 break-all font-mono text-sm text-muted">{handle}</p>
              {profile.github_username && (
                <a
                  href={`https://github.com/${encodeURIComponent(profile.github_username)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex min-h-11 items-center gap-1.5 rounded-input font-mono text-xs text-indigo transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <GitBranch className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  github.com/{profile.github_username}
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                </a>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:justify-end">
            {isSample && (
              <span className="rounded-full bg-moss-soft px-3 py-1.5 text-xs font-medium text-moss">
                Sample profile
              </span>
            )}
            <CopyButton value={shareUrl} label="Copy link" />
            <Link to={wrappedHref} className={buttonClasses({})}>
              View wrapped
              <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            </Link>
          </div>
        </div>

        {(profile.bio || profile.goal) && (
          <div className="mt-6 max-w-2xl space-y-2 text-sm leading-relaxed text-muted">
            {profile.bio && <p className="text-wrap-pretty">{profile.bio}</p>}
            {profile.goal && <p className="text-wrap-pretty">{profile.goal}</p>}
          </div>
        )}
      </div>

      <dl className="grid grid-cols-2 divide-border border-b border-border sm:grid-cols-4 sm:divide-x">
        {stats.map((stat, index) => (
          <div
            key={stat.label}
            className={`px-4 py-4 sm:px-5 ${index > 0 ? 'border-t border-border sm:border-t-0' : ''}`}
          >
            <dt className="text-xs text-muted">{stat.label}</dt>
            <dd className="mt-1 font-mono text-lg text-ink break-words">{stat.value}</dd>
          </div>
        ))}
      </dl>
    </header>
  )
}

export default ProfileHero
