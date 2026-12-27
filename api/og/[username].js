import {
  SITE_URL,
  escapeHtml as escapeXml,
  initialsFor,
  isTrustedAvatarUrl,
  normalizeUsername,
  trimText,
} from '../../src/lib/seo.js'

export const config = { runtime: 'edge' }

const FALLBACK_SUPABASE_URL = 'https://ovkwkyhffkxdpygqrrmb.supabase.co'
const FALLBACK_SUPABASE_ANON_KEY = 'sb_publishable_ORBwQee-1uZawHoIyxp9GA_MQ33R2bj'
const CACHE_SOON = 'public, max-age=0, s-maxage=60, stale-while-revalidate=120'
const RETRY_AFTER_SECONDS = '60'
const ALLOWED_AVATAR_TYPES = new Set(['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/gif'])

class UpstreamError extends Error {}

function getSupabaseConfig() {
  const e = globalThis.process?.env ?? {}
  return {
    supabaseUrl: e.SUPABASE_URL || e.VITE_SUPABASE_URL || FALLBACK_SUPABASE_URL,
    anonKey: e.SUPABASE_ANON_KEY || e.SUPABASE_PUBLISHABLE_KEY || e.VITE_SUPABASE_ANON_KEY || FALLBACK_SUPABASE_ANON_KEY,
  }
}

async function fetchPublicProfile(username) {
  const { supabaseUrl, anonKey } = getSupabaseConfig()
  if (!supabaseUrl || !anonKey) throw new UpstreamError('Supabase is not configured')
  const url = new URL('/rest/v1/profiles', supabaseUrl)
  url.searchParams.set('username', `eq.${username}`)
  url.searchParams.set('is_public', 'eq.true')
  url.searchParams.set('select', 'username,display_name,bio,goal,avatar_url,is_public')
  url.searchParams.set('limit', '1')
  const response = await fetch(url.toString(), {
    headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` },
  })
  if (!response.ok) throw new UpstreamError(`Supabase profiles request failed (${response.status})`)
  const rows = await response.json()
  return rows?.[0] ?? null
}

async function fetchAvatarDataUrl(url) {
  if (!isTrustedAvatarUrl(url)) return null
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 2500)
  try {
    const res = await fetch(url, { signal: controller.signal, redirect: 'follow' })
    if (!res.ok) return null
    const contentType = (res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase()
    if (!ALLOWED_AVATAR_TYPES.has(contentType)) return null
    const length = Number(res.headers.get('content-length') || 0)
    if (length > 2_000_000) return null
    const buf = await res.arrayBuffer()
    if (buf.byteLength === 0 || buf.byteLength > 2_000_000) return null
    const bytes = new Uint8Array(buf)
    let binary = ''
    for (let i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i])
    return `data:${contentType};base64,${btoa(binary)}`
  } catch {
    return null
  } finally {
    clearTimeout(timeout)
  }
}

function svgFrame({ title, subtitle, handle = '', avatarData = null, initials = 'LG', footer = 'Version control your growth.', status = 200, noindex = false }) {
  const safeTitle = escapeXml(title)
  const safeSubtitle = escapeXml(subtitle)
  const safeHandle = escapeXml(handle)
  const safeFooter = escapeXml(footer)
  const safeInitials = escapeXml(initials)
  const avatar = avatarData
    ? `<defs><clipPath id="avatarClip"><circle cx="160" cy="315" r="74"/></clipPath></defs>
       <image href="${avatarData}" x="86" y="241" width="148" height="148" clip-path="url(#avatarClip)" preserveAspectRatio="xMidYMid slice" />
       <circle cx="160" cy="315" r="74" fill="none" stroke="#ffffff" stroke-width="4"/>`
    : `<circle cx="160" cy="315" r="74" fill="#e6e9fb" stroke="#ffffff" stroke-width="4"/>
       <text x="160" y="328" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="44" font-weight="600" fill="#2f4be0">${safeInitials}</text>`

  const body = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img" aria-label="${safeTitle}">
  <defs>
    <radialGradient id="g1" cx="15%" cy="20%" r="60%">
      <stop offset="0%" stop-color="#fbe8e1"/>
      <stop offset="100%" stop-color="#fbe8e1" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="g2" cx="80%" cy="30%" r="55%">
      <stop offset="0%" stop-color="#e6e9fb"/>
      <stop offset="100%" stop-color="#e6e9fb" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="g3" cx="50%" cy="85%" r="60%">
      <stop offset="0%" stop-color="#e2f2e9"/>
      <stop offset="100%" stop-color="#e2f2e9" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="#f6f5f1"/>
  <rect width="1200" height="630" fill="url(#g1)"/>
  <rect width="1200" height="630" fill="url(#g2)"/>
  <rect width="1200" height="630" fill="url(#g3)"/>
  <rect x="48" y="48" width="1104" height="534" rx="36" fill="rgba(255,255,255,0.74)" stroke="rgba(20,20,19,0.10)"/>
  <text x="104" y="118" font-family="Inter, Arial, sans-serif" font-size="34" font-weight="600" fill="#141413" letter-spacing="-1">LevelGit</text>
  <text x="1096" y="118" text-anchor="end" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="22" fill="#5f5e58">${escapeXml(SITE_URL.replace('https://', ''))}${handle ? `/u/${escapeXml(handle.replace(/^@/, ''))}` : ''}</text>
  ${avatar}
  <text x="280" y="286" font-family="Inter, Arial, sans-serif" font-size="68" font-weight="600" fill="#141413" letter-spacing="-2">${safeTitle}</text>
  ${safeHandle ? `<text x="280" y="336" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="30" fill="#5f5e58">${safeHandle}</text>` : ''}
  <text x="280" y="${safeHandle ? 392 : 350}" font-family="Inter, Arial, sans-serif" font-size="30" fill="#5f5e58">${safeSubtitle}</text>
  <rect x="104" y="492" rx="20" ry="20" width="170" height="44" fill="#e2f2e9"/>
  <text x="189" y="521" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="20" font-weight="500" fill="#1f7a4d">Public profile</text>
  <rect x="290" y="492" rx="20" ry="20" width="210" height="44" fill="#fbe8e1"/>
  <text x="395" y="521" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="20" font-weight="500" fill="#b93a18">Learning commits</text>
  <text x="1096" y="521" text-anchor="end" font-family="Inter, Arial, sans-serif" font-size="22" fill="#5f5e58">${safeFooter}</text>
</svg>`

  return new Response(body, {
    status,
    headers: {
      'content-type': 'image/svg+xml; charset=utf-8',
      'cache-control': status === 503 ? 'no-store' : CACHE_SOON,
      ...(status === 503 ? { 'retry-after': RETRY_AFTER_SECONDS } : {}),
      ...(noindex ? { 'x-robots-tag': 'noindex, nofollow' } : {}),
    },
  })
}

export default async function handler(request, context) {
  const fromPath = request.url.match(/\/api\/og\/([^/]+?)(?:\.(?:png|svg))?(?:[?#].*)?$/)?.[1]
  let raw
  try {
    raw = decodeURIComponent(context?.params?.username || fromPath || '')
  } catch {
    raw = ''
  }
  const username = normalizeUsername(raw)

  if (!username) {
    return svgFrame({
      title: 'Profile not available',
      subtitle: 'This public profile could not be found.',
      initials: 'LG',
      status: 404,
      noindex: true,
    })
  }

  let profile
  try {
    profile = await fetchPublicProfile(username)
  } catch (error) {
    console.error('Public OG profile lookup failed:', error)
    return svgFrame({
      title: 'Profile temporarily unavailable',
      subtitle: 'This preview could not be loaded right now. Please try again shortly.',
      initials: 'LG',
      status: 503,
    })
  }
  if (!profile || !profile.is_public) {
    return svgFrame({
      title: 'Profile not available',
      subtitle: 'This public profile could not be found.',
      initials: 'LG',
      status: 404,
      noindex: true,
    })
  }

  const displayName = trimText(profile.display_name, 40) || `@${username}`
  const handle = `@${username}`
  const bio = trimText(profile.bio || profile.goal, 72) || 'Tracking learning commits on LevelGit.'
  const avatarUrl = isTrustedAvatarUrl(profile.avatar_url) ? profile.avatar_url : null
  const avatarData = avatarUrl ? await fetchAvatarDataUrl(avatarUrl) : null

  return svgFrame({
    title: displayName,
    subtitle: bio,
    handle,
    avatarData,
    initials: initialsFor(displayName),
  })
}
