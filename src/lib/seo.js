export const SITE_URL = 'https://levelgit.vercel.app'
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og/og-home-v3.png`
export const DEFAULT_OG_IMAGE_ALT = 'LevelGit — version control your growth'
export const PROFILE_OG_IMAGE = `${SITE_URL}/og/og-profile-v1.png`
export const PROFILE_OG_IMAGE_ALT = 'LevelGit public profile'
export const WRAPPED_OG_IMAGE = `${SITE_URL}/og/og-wrapped-v1.png`
export const WRAPPED_OG_IMAGE_ALT = 'LevelGit wrapped'
export const OG_IMAGE_WIDTH = '1200'
export const OG_IMAGE_HEIGHT = '630'
export const OG_IMAGE_TYPE = 'image/png'
export const DEFAULT_TITLE = 'LevelGit — Version control your growth'
export const DEFAULT_DESCRIPTION =
  'LevelGit is a learning journal for developers. Turn what you learn into commits with real evidence, level up skills, and share your progress when you choose.'
export const USERNAME_RE = /^[a-z0-9_]{3,24}$/

export function normalizeUsername(value) {
  const username = String(value || '').trim().toLowerCase()
  return USERNAME_RE.test(username) ? username : ''
}

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export function trimText(value, max = 160) {
  const text = String(value ?? '').replace(/\s+/g, ' ').trim()
  if (!text) return ''
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text
}

export function profileTitle(profile) {
  const name = trimText(profile?.display_name, 60) || `@${profile?.username || 'user'}`
  const handle = profile?.username ? `@${profile.username}` : '@user'
  return `${name} (${handle}) · LevelGit`
}

export function profileDescription(profile) {
  const bio = trimText(profile?.bio, 160)
  if (bio) return bio
  const goal = trimText(profile?.goal, 160)
  if (goal) return goal
  const name = trimText(profile?.display_name, 40) || (profile?.username ? `@${profile.username}` : 'This developer')
  return `${name} is tracking learning commits on LevelGit.`
}

export function isTrustedAvatarUrl(value) {
  if (!value) return false
  let url
  try {
    url = new URL(String(value))
  } catch {
    return false
  }
  if (url.protocol !== 'https:') return false
  const host = url.hostname.toLowerCase()
  if (host === 'avatars.githubusercontent.com') return true
  if (host === 'github.com' || host === 'user-images.githubusercontent.com') return true
  // Supabase storage public avatars for this project host pattern.
  if (host.endsWith('.supabase.co') && url.pathname.startsWith('/storage/v1/object/public/')) return true
  return false
}

export function initialsFor(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (parts.length === 0) return 'LG'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0] || ''}${parts[parts.length - 1][0] || ''}`.toUpperCase()
}
