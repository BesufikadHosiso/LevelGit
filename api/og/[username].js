import { ImageResponse } from '@vercel/og'
import { createElement as h } from 'react'
import {
  initialsFor,
  isTrustedAvatarUrl,
  normalizeUsername,
  trimText,
} from '../../src/lib/seo.js'

export const config = { runtime: 'nodejs', maxDuration: 15 }

const FALLBACK_SUPABASE_URL = 'https://ovkwkyhffkxdpygqrrmb.supabase.co'
const FALLBACK_SUPABASE_ANON_KEY = 'sb_publishable_ORBwQee-1uZawHoIyxp9GA_MQ33R2bj'
const CACHE_SOON = 'public, max-age=0, s-maxage=60, stale-while-revalidate=120'
const RETRY_AFTER_SECONDS = '60'
const ALLOWED_AVATAR_TYPES = new Set(['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/gif'])
const MAX_AVATAR_BYTES = 2 * 1024 * 1024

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
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${anonKey}`,
      Accept: 'application/json',
    },
  })
  if (!response.ok) throw new UpstreamError(`Profile lookup failed (${response.status})`)
  const rows = await response.json()
  return Array.isArray(rows) && rows[0] ? rows[0] : null
}

function contentTypeFromBytes(bytes) {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg'
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return 'image/png'
  if (bytes.length >= 6 && bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38) return 'image/gif'
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
  ) return 'image/webp'
  return ''
}

async function fetchAvatarDataUrl(url) {
  if (!isTrustedAvatarUrl(url)) return ''
  try {
    const response = await fetch(url, {
      redirect: 'follow',
      signal: AbortSignal.timeout(2500),
      headers: { accept: 'image/png,image/jpeg,image/webp,image/gif,image/*;q=0.5' },
    })
    if (!response.ok) return ''
    const contentLength = Number(response.headers.get('content-length') || 0)
    if (contentLength > MAX_AVATAR_BYTES) return ''
    const buffer = await response.arrayBuffer()
    if (buffer.byteLength === 0 || buffer.byteLength > MAX_AVATAR_BYTES) return ''
    const bytes = new Uint8Array(buffer)
    const typeFromHeader = (response.headers.get('content-type') || '').split(';')[0].trim().toLowerCase()
    const type = ALLOWED_AVATAR_TYPES.has(typeFromHeader) ? typeFromHeader : contentTypeFromBytes(bytes)
    if (!ALLOWED_AVATAR_TYPES.has(type)) return ''
    let binary = ''
    for (let i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i])
    return `data:${type};base64,${btoa(binary)}`
  } catch {
    return ''
  }
}

function logoMark() {
  return h('svg', { width: 44, height: 44, viewBox: '442 140 396 396', fill: 'none' },
    h('path', { fill: '#B93A18', fillRule: 'evenodd', d: 'M475 397 L540 360 V313 L605 276 V228 L673 263 V433 H805 V499 H556 L475 452 Z M497 405 L541 379 L604 414 L557 441 Z M561 319 L608 292 L669 327 L623 355 Z' }),
    h('g', { stroke: '#B93A18', strokeWidth: '15', strokeLinejoin: 'miter' },
      h('path', { d: 'M612.5 250 V229 L696 181 L798 241 V357' }),
      h('path', { d: 'M694 230 V418' }),
      h('path', { d: 'M694 332 L734 309 V272 M734 278 L798 241' }),
    ),
    h('circle', { cx: '694', cy: '230', r: '16', fill: '#B93A18' }),
    h('circle', { cx: '734', cy: '272', r: '15.5', fill: '#B93A18' }),
  )
}

function baseFrame({ label, title, subtitle, footer, body }) {
  return h('div', {
    style: {
      width: '1200px', height: '630px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
      padding: '56px 64px', background: '#F9F9F7', color: '#1A1A1A',
      fontFamily: 'ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif', position: 'relative',
    },
  },
    h('div', { style: { position: 'absolute', inset: 0, background: 'radial-gradient(circle at 85% 20%, rgba(185,58,24,0.10), transparent 38%)' } }),
    h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', position: 'relative' } },
      h('div', { style: { display: 'flex', alignItems: 'center', gap: '14px' } },
        logoMark(),
        h('div', { style: { display: 'flex', fontSize: '34px', fontWeight: 700, letterSpacing: '-0.03em', color: '#1A1A1A' } }, 'LevelGit'),
      ),
      h('div', { style: { display: 'flex', fontSize: '18px', color: '#7A7770', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' } }, label),
    ),
    h('div', { style: { display: 'flex', flexDirection: 'column', gap: '18px', position: 'relative', maxWidth: '920px' } },
      body,
      h('div', { style: { display: 'flex', fontSize: title.size, lineHeight: 1.05, fontWeight: 700, letterSpacing: '-0.04em', color: '#1A1A1A' } }, title.text),
      subtitle ? h('div', { style: { display: 'flex', fontSize: '30px', color: '#5A5852', lineHeight: 1.35 } }, subtitle) : null,
    ),
    h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', position: 'relative' } },
      h('div', { style: { display: 'flex', fontSize: '22px', color: '#7A7770' } }, footer),
      h('div', { style: { display: 'flex', fontSize: '20px', color: '#B93A18', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' } }, 'levelgit.vercel.app'),
    ),
  )
}

function unavailableImage() {
  return baseFrame({
    label: 'PUBLIC PROFILE',
    title: { text: 'Profile temporarily unavailable', size: 64 },
    subtitle: 'Please try again shortly.',
    footer: 'LevelGit',
    body: null,
  })
}

function fallbackImage() {
  return baseFrame({
    label: 'PUBLIC PROFILE',
    title: { text: 'Profile not found', size: 72 },
    subtitle: 'This LevelGit profile is not available.',
    footer: 'Version control your growth',
    body: null,
  })
}

function profileImage(profile, avatarDataUrl) {
  const username = normalizeUsername(profile.username) || 'user'
  const displayName = trimText(profile.display_name, 48) || `@${username}`
  const handle = `@${username}`
  const bio = trimText(profile.bio || profile.goal, 120) || 'Tracking learning commits on LevelGit.'
  const initials = initialsFor(displayName)

  return baseFrame({
    label: 'PUBLIC PROFILE',
    title: { text: displayName, size: displayName.length > 26 ? 62 : 76 },
    subtitle: bio,
    footer: 'Learning in public, one commit at a time.',
    body: h('div', { style: { display: 'flex', alignItems: 'center', gap: '24px' } },
      avatarDataUrl
        ? h('img', { src: avatarDataUrl, width: '112', height: '112', alt: '', style: { width: '112px', height: '112px', borderRadius: '999px', objectFit: 'cover', border: '4px solid #F0EEEA' } })
        : h('div', { style: { width: '112px', height: '112px', borderRadius: '999px', background: '#E8E8E3', border: '4px solid #F0EEEA', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#5A5852', fontSize: '38px', fontWeight: 700 } }, initials),
      h('div', { style: { display: 'flex', flexDirection: 'column', gap: '6px' } },
        h('div', { style: { display: 'flex', fontSize: '34px', color: '#B93A18', fontWeight: 600 } }, handle),
        h('div', { style: { display: 'flex', fontSize: '20px', color: '#7A7770', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' } }, `levelgit.vercel.app/u/${username}`),
      ),
    ),
  })
}

async function pngResponse(element, { status = 200, cacheControl = CACHE_SOON, headers = {} } = {}) {
  const options = {
    width: 1200,
    height: 630,
    status,
    headers: {
      'content-type': 'image/png',
      'cache-control': cacheControl,
      ...headers,
    },
  }
  const render = globalThis.__renderOgImage
  if (typeof render === 'function') return render(element, options)
  return new ImageResponse(element, options)
}

function safeDecode(value) {
  try {
    return decodeURIComponent(String(value || ''))
  } catch {
    return ''
  }
}

function extractRawUsername(request, url) {
  const fromQuery = url.searchParams.get('username') || request?.query?.username
  if (fromQuery) return String(fromQuery)

  const segments = url.pathname.split('/').filter(Boolean)
  const ogIndex = segments.lastIndexOf('og')
  const fromPath = ogIndex >= 0 ? segments[ogIndex + 1] : segments[segments.length - 1]
  if (fromPath && fromPath !== '[username]') return safeDecode(fromPath)
  return ''
}

async function handleOgRequest(request) {
  const url = new URL(request.url, 'https://levelgit.vercel.app')
  const raw = extractRawUsername(request, url).replace(/\.(?:png|svg)$/i, '')
  const username = normalizeUsername(raw)
  if (!username) {
    return await pngResponse(fallbackImage(), { status: 404, headers: { 'x-robots-tag': 'noindex, nofollow' } })
  }

  let profile
  try {
    profile = await fetchPublicProfile(username)
  } catch (error) {
    console.error('[og] profile lookup failed', error)
    return await pngResponse(unavailableImage(), {
      status: 503,
      cacheControl: 'no-store',
      headers: { 'Retry-After': RETRY_AFTER_SECONDS },
    })
  }

  if (!profile?.is_public) {
    return await pngResponse(fallbackImage(), { status: 404, headers: { 'x-robots-tag': 'noindex, nofollow' } })
  }

  const avatarDataUrl = await fetchAvatarDataUrl(profile.avatar_url)
  return await pngResponse(profileImage(profile, avatarDataUrl), { status: 200, cacheControl: CACHE_SOON })
}

export async function GET(request) {
  return handleOgRequest(request)
}

export default {
  fetch: handleOgRequest,
}
